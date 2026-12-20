"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function Home() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    api
      .get("/health")
      .then((response) => {
        setMessage("Backend connected successfully!");
      })
      .catch((error) => {
        console.error(error);
        setMessage("Backend connection failed.");
      });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-2xl font-bold">{message}</h1>
    </main>
  );
}