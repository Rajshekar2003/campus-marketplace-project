import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Inbox() {
  const [messages, setMessages] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const fetchConversations = async () => {
    const response = await fetch(
      "http://localhost:5001/api/messages/conversations",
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
    fetchConversations();
  }, []);

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 dark:text-white">
        Inbox
      </h2>

      {messages.map((msg, index) => {
        const otherUser =
          msg.sender._id === currentUser._id
            ? msg.receiver
            : msg.sender;

        return (
          <div
            key={index}
            onClick={() =>
              navigate(`/chat/${msg.product._id}/${otherUser._id}`)
            }
            className="p-4 border-b cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <p className="font-semibold dark:text-white">
              {msg.product.name}
            </p>
            <p className="text-gray-500">
              Chat with {otherUser.name}
            </p>
            <p className="text-sm text-gray-400">
              {msg.text}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default Inbox;