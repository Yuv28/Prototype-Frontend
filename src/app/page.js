"use client";
import Link from "next/link";
import { usePlayers } from "../context/PlayerContext";

export default function Home() {
  const { players, deletePlayer, editPlayer } = usePlayers();

  const handleEdit = (player) => {
    const newName = prompt("Enter new name:", player.name);
    if (newName && newName.trim() !== "") {
      editPlayer(player.id, newName.trim());
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Tennis Team Dashboard</h1>

      <Link
        href="/add-player"
        className="bg-blue-600 text-white px-4 py-2 rounded mb-6 inline-block"
      >
        + Add New Player
      </Link>

      <div className="mt-6 space-y-3">
        {players.map((player) => (
          <div
            key={player.id}
            className="flex justify-between items-center bg-white p-4 rounded shadow hover:bg-gray-100"
          >
            {/* Player name link */}
            <Link href={`/players/${player.id}`} className="font-medium">
              {player.name}
            </Link>

            {/* Edit & Delete buttons */}
            <div className="space-x-2">
              <button
                onClick={() => handleEdit(player)}
                className="text-blue-600 hover:underline"
              >
                Edit
              </button>
              <button
                onClick={() => deletePlayer(player.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}