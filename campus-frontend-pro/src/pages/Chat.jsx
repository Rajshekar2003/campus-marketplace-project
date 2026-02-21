import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io("http://localhost:5001");

function Chat() {
  const { productId, sellerId } = useParams();
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const receiverId =
    currentUser._id === sellerId ? null : sellerId;

  // Load previous conversation
  const loadMessages = async () => {
    const response = await fetch(
      `http://localhost:5001/api/messages/${productId}/${sellerId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    setMessages(data);
  };

  useEffect(() => {
    socket.emit("joinRoom", productId);

    socket.on("receiveMessage", (data) => {
      if (data.product === productId) {
        setMessages((prev) => [...prev, data]);
      }
    });

    loadMessages();

    return () => {
      socket.off("receiveMessage");
    };
  }, [productId]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const msgData = {
      productId,
      receiverId: sellerId,
      text: message,
    };

    // Save to DB
    const response = await fetch(
      "http://localhost:5001/api/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(msgData),
      }
    );

    const savedMessage = await response.json();

    // Emit real-time
    socket.emit("sendMessage", {
      product: productId,
      text: message,
      sender: currentUser._id,
    });

    setMessages((prev) => [...prev, savedMessage]);
    setMessage("");
  };

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4 dark:text-white">
        Chat About This Product
      </h2>

      <div className="h-80 overflow-y-auto border rounded-lg p-4 mb-4 dark:border-gray-600">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-2 ${
              msg.sender === currentUser._id
                ? "text-right"
                : "text-left"
            }`}
          >
            <span className="inline-block px-4 py-2 rounded-lg bg-blue-500 text-white">
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          className="flex-1 border px-4 py-2 rounded-lg dark:bg-gray-700 dark:text-white"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default Chat;