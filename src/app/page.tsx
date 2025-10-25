/** biome-ignore-all lint/a11y/useButtonType: buttons without type are acceptable in React */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: index keys are safe for static lists */
"use client";

import { useState } from "react";

type Flashcard = {
  author: string;
  title: string;
  description: string;
};

type GameState = "input" | "selectTitle" | "selectAuthor" | "correct" | "wrong";
type Difficulty = "normal" | "hard";

export default function Home() {
  const [jsonInput, setJsonInput] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCard, setCurrentCard] = useState<Flashcard | null>(null);
  const [gameState, setGameState] = useState<GameState>("input");
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [titleInput, setTitleInput] = useState("");
  const [authorInput, setAuthorInput] = useState("");
  const [inputMode, setInputMode] = useState<"json" | "base64">("json");

  const handleJsonSubmit = () => {
    try {
      let parsed: Flashcard[];
      if (inputMode === "base64") {
        // Decode base64 to JSON
        const decoded = Buffer.from(jsonInput, 'base64').toString('utf-8');
        parsed = JSON.parse(decoded);
      } else {
        parsed = JSON.parse(jsonInput);
      }
      
      if (!Array.isArray(parsed)) {
        setError("Input must be an array");
        return;
      }
      if (parsed.length === 0) {
        setError("Array cannot be empty");
        return;
      }
      // Validate structure
      for (const item of parsed) {
        if (!item.author || !item.title || !item.description) {
          setError("Each item must have author, title, and description");
          return;
        }
      }
      setFlashcards(parsed);
      setError("");
      startNewRound(parsed);
    } catch {
      setError(inputMode === "base64" ? "Invalid base64 or JSON format" : "Invalid JSON format");
    }
  };

  const encodeToBase64 = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const encoded = btoa(JSON.stringify(parsed));
      setJsonInput(encoded);
      setInputMode("base64");
      setError("");
    } catch {
      setError("Invalid JSON format - cannot encode");
    }
  };

  const decodeFromBase64 = () => {
    try {
      const decoded = atob(jsonInput.trim());
      const parsed = JSON.parse(decoded);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setInputMode("json");
      setError("");
    } catch {
      setError("Invalid base64 format - cannot decode");
    }
  };

  const startNewRound = (cards: Flashcard[]) => {
    const randomCard = cards[Math.floor(Math.random() * cards.length)];
    setCurrentCard(randomCard);
    setSelectedTitle(null);
    setTitleInput("");
    setAuthorInput("");
    setGameState("selectTitle");
  };

  const handleTitleClick = (title: string) => {
    setSelectedTitle(title);
    if (currentCard && title === currentCard.title) {
      setGameState("selectAuthor");
    } else {
      setGameState("wrong");
    }
  };

  const handleTitleSubmit = () => {
    const trimmedInput = titleInput.trim();
    if (!trimmedInput) return;

    setSelectedTitle(trimmedInput);
    if (currentCard && trimmedInput.toLowerCase() === currentCard.title.toLowerCase()) {
      setGameState("selectAuthor");
    } else {
      setGameState("wrong");
    }
  };

  const handleAuthorClick = (author: string) => {
    if (currentCard && author === currentCard.author) {
      setGameState("correct");
    } else {
      setGameState("wrong");
    }
  };

  const handleAuthorSubmit = () => {
    const trimmedInput = authorInput.trim();
    if (!trimmedInput) return;

    if (currentCard && trimmedInput.toLowerCase() === currentCard.author.toLowerCase()) {
      setGameState("correct");
    } else {
      setGameState("wrong");
    }
  };

  const handleNextCard = () => {
    startNewRound(flashcards);
  };

  const handleReset = () => {
    setCurrentCard(null);
    setGameState("input");
    setSelectedTitle(null);
    setError("");
    setTitleInput("");
    setAuthorInput("");
  };

  // Get unique authors
  const getUniqueAuthors = () => {
    const authors = flashcards.map(card => card.author);
    return Array.from(new Set(authors));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <main className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800 dark:text-white">
          Flashcards Game
        </h1>

        {gameState === "input" && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
              Enter Flashcards JSON
            </h2>
            <textarea
              className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`[\n  {\n    "author": "Author Name",\n    "title": "Book Title",\n    "description": "Book description..."\n  }\n]`}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            {error && (
              <p className="text-red-500 dark:text-red-400 mt-2 text-sm">{error}</p>
            )}

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-200">
                Select Difficulty:
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setDifficulty("normal")}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    difficulty === "normal"
                      ? "bg-blue-600 text-white shadow-lg scale-105"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  Normal
                </button>
                <button
                  onClick={() => setDifficulty("hard")}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    difficulty === "hard"
                      ? "bg-red-600 text-white shadow-lg scale-105"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  Hard
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {difficulty === "normal"
                  ? "Click to select from multiple choices"
                  : "Type your answers manually"}
              </p>
            </div>

            <button
              onClick={handleJsonSubmit}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Start Game
            </button>

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-200">
                Input Mode:
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setInputMode("json")}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    inputMode === "json"
                      ? "bg-green-600 text-white shadow-lg scale-105"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  JSON
                </button>
                <button
                  onClick={() => setInputMode("base64")}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    inputMode === "base64"
                      ? "bg-green-600 text-white shadow-lg scale-105"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                  }`}
                >
                  Base64
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {inputMode === "json"
                  ? "Paste your JSON array directly"
                  : "Paste your Base64 encoded string"}
              </p>
            </div>

            {inputMode === "json" && (
              <button
                onClick={encodeToBase64}
                className="mt-4 w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Convert to Base64
              </button>
            )}

            {inputMode === "base64" && (
              <button
                onClick={decodeFromBase64}
                className="mt-4 w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Convert to JSON
              </button>
            )}
          </div>
        )}

        {gameState === "selectTitle" && currentCard && difficulty === "normal" && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <div className="mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">Description:</span>
              <p className="text-xl text-gray-800 dark:text-gray-200 mt-2 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                {currentCard.description}
              </p>
            </div>
            <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Select the correct title:
            </h3>
            <div className="grid gap-3">
              {flashcards.map((card, index) => (
                <button
                  key={index}
                  onClick={() => handleTitleClick(card.title)}
                  className="p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-blue-100 dark:hover:bg-gray-700 hover:border-blue-500 transition-all text-left text-gray-800 dark:text-gray-200 font-medium"
                >
                  {card.title}
                </button>
              ))}
            </div>
            <button
              onClick={handleReset}
              className="mt-6 w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Reset Game
            </button>
          </div>
        )}

        {gameState === "selectTitle" && currentCard && difficulty === "hard" && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <div className="mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">Description:</span>
              <p className="text-xl text-gray-800 dark:text-gray-200 mt-2 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                {currentCard.description}
              </p>
            </div>
            <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Type the correct title:
            </h3>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleTitleSubmit()}
              placeholder="Enter the title..."
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              // biome-ignore lint/a11y/noAutofocus: autofocus improves UX for text input games
              autoFocus
            />
            <button
              onClick={handleTitleSubmit}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Submit
            </button>
            <button
              onClick={handleReset}
              className="mt-3 w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Reset Game
            </button>
          </div>
        )}

        {gameState === "selectAuthor" && currentCard && selectedTitle && difficulty === "normal" && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <div className="mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">Description:</span>
              <p className="text-xl text-gray-800 dark:text-gray-200 mt-2 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                {currentCard.description}
              </p>
            </div>
            <div className="mb-6">
              <span className="text-sm text-green-600 dark:text-green-400">✓ Selected Title:</span>
              <p className="text-lg text-gray-800 dark:text-gray-200 mt-1 font-semibold">
                {selectedTitle}
              </p>
            </div>
            <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Now select the correct author:
            </h3>
            <div className="grid gap-3">
              {getUniqueAuthors().map((author, index) => (
                <button
                  key={index}
                  onClick={() => handleAuthorClick(author)}
                  className="p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-blue-100 dark:hover:bg-gray-700 hover:border-blue-500 transition-all text-left text-gray-800 dark:text-gray-200 font-medium"
                >
                  {author}
                </button>
              ))}
            </div>
            <button
              onClick={handleReset}
              className="mt-6 w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Reset Game
            </button>
          </div>
        )}

        {gameState === "selectAuthor" && currentCard && selectedTitle && difficulty === "hard" && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <div className="mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">Description:</span>
              <p className="text-xl text-gray-800 dark:text-gray-200 mt-2 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                {currentCard.description}
              </p>
            </div>
            <div className="mb-6">
              <span className="text-sm text-green-600 dark:text-green-400">✓ Entered Title:</span>
              <p className="text-lg text-gray-800 dark:text-gray-200 mt-1 font-semibold">
                {selectedTitle}
              </p>
            </div>
            <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Now type the correct author:
            </h3>
            <input
              type="text"
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAuthorSubmit()}
              placeholder="Enter the author..."
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              // biome-ignore lint/a11y/noAutofocus: autofocus improves UX for text input games
              autoFocus
            />
            <button
              onClick={handleAuthorSubmit}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Submit
            </button>
            <button
              onClick={handleReset}
              className="mt-3 w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Reset Game
            </button>
          </div>
        )}

        {gameState === "correct" && currentCard && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold text-green-600 dark:text-green-400 mb-4">
              Correct!
            </h2>
            <div className="text-left mb-6 p-4 bg-green-50 dark:bg-gray-700 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                <span className="font-semibold">Title:</span> {currentCard.title}
              </p>
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                <span className="font-semibold">Author:</span> {currentCard.author}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-semibold">Description:</span> {currentCard.description}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleNextCard}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Next Card
              </button>
              <button
                onClick={handleReset}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Reset Game
              </button>
            </div>
          </div>
        )}

        {gameState === "wrong" && currentCard && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-3xl font-bold text-red-600 dark:text-red-400 mb-4">
              Wrong!
            </h2>
            <div className="text-left mb-6 p-4 bg-red-50 dark:bg-gray-700 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                <span className="font-semibold">Correct Title:</span> {currentCard.title}
              </p>
              <p className="text-gray-700 dark:text-gray-300 mb-2">
                <span className="font-semibold">Correct Author:</span> {currentCard.author}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-semibold">Description:</span> {currentCard.description}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleNextCard}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Try Another
              </button>
              <button
                onClick={handleReset}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Reset Game
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
