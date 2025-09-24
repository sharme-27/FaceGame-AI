import React, { useState } from "react";

const EmojiGame = () => {
  const emojis = ["😀", "😂", "😍", "😎", "🤔"];
  const [correctEmoji, setCorrectEmoji] = useState("😍"); // correct one
  const [message, setMessage] = useState("");

  const handleClick = (emoji) => {
    if (emoji === correctEmoji) {
      setMessage("🎉 Correct! You win!");
    } else {
      setMessage("❌ Oops! Wrong choice");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">Pick the right emoji 🎮</h1>
      <div className="flex space-x-4">
        {emojis.map((emoji, index) => (
          <button
            key={index}
            onClick={() => handleClick(emoji)}
            className="text-5xl hover:scale-125 transition-transform"
          >
            {emoji}
          </button>
        ))}
      </div>
      {message && (
        <p className="text-xl mt-6 animate-bounce">{message}</p>
      )}
    </div>
  );
};

export default EmojiGame;
