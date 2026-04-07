"use client";
import { createContext, useContext, useState } from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [players, setPlayers] = useState([
    { id: 1, name: "John Smith" },
    { id: 2, name: "Alex Johnson" },
  ]);
  const deletePlayer = (id) => {
    setPlayers((prev) => prev.filter(player => player.id !== id));
};

  const editPlayer = (id, newName) => {
    setPlayers((prev) =>
        prev.map(player => player.id === id ? { ...player, name: newName } : player)
  );
};
  const addPlayer = (name) => {
    const newPlayer = {
      id: Date.now(),
      name,
    };
    setPlayers((prev) => [...prev, newPlayer]);
  };
  

  return (
    <PlayerContext.Provider value={{ players, addPlayer, deletePlayer, editPlayer }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayers() {
  return useContext(PlayerContext);
}