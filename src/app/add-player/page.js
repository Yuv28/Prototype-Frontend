"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePlayers } from "../../context/PlayerContext";

export default function AddPlayer() {
  const [name, setName] = useState("");
  const router = useRouter();
  const { addPlayer } = usePlayers();

  const handleSubmit = (e) => {
    e.preventDefault();
    addPlayer(name);
    router.push("/");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Add New Player</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Player Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 border rounded"
          required
        />

        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Save Player
        </button>
      </form>
    </div>
  );
}