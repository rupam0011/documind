
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import axios from "axios";
import CreateKnowledgeBase from "./create-knowledge-base";
import { KnowledgeBase } from "@/types/knowledge-base";



export default function KnowledgeBaseDashboard() {
    const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleKnowledgeBaseCreated = (newKnowledgeBase: KnowledgeBase) => {
        setKnowledgeBases((prev) => [newKnowledgeBase, ...prev]);
    };

    useEffect(() => {
        const fetchKnowledgeBases = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/knowledge-bases");

                setKnowledgeBases(response.data.data);
            }
            catch (error) {
                console.error("Fetch error:", error);

                if (axios.isAxiosError(error)) {
                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        "Something went wrong"
                    );
                } else {
                    setError("An unexpected error occurred");
                }
            }
            finally {
                setLoading(false);
            }
        };

        fetchKnowledgeBases();
    }, []);

    if (loading) {
        return <p>Loading knowledge bases...</p>;
    }

    if (error) {
        return <p>Error: {error}</p>;
    }

    return (
        <main className="p-6">
          <CreateKnowledgeBase onCreated={handleKnowledgeBaseCreated} />

            <h1 className="text-2xl font-bold">
                My Knowledge Bases
            </h1>

            {knowledgeBases.length === 0 ? (
                <p className="mt-4 text-gray-500">
                    You haven't created any knowledge bases yet.
                </p>
            ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {knowledgeBases.map((kb) => (
                        <div
                            key={kb._id}
                            className="rounded-xl border p-5"
                        >
                            <h2 className="text-lg font-semibold">
                                {kb.name}
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                {kb.description || "No description"}
                            </p>

                            <p className="mt-4 text-xs text-gray-400">
                                Created:{" "}
                                {new Date(kb.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}
