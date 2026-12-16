
"use client";

import api from "@/lib/axios";
import { KnowledgeBase } from "@/types/knowledge-base";
import axios from "axios";
import { useState, type SubmitEvent } from "react";




interface CreateKnowledgeBaseProps {
    onCreated: (knowledgeBase: KnowledgeBase) => void;
}

export default function CreateKnowledgeBase({
    onCreated,
}: CreateKnowledgeBaseProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");


            const response = await api.post("/knowledge-bases", {
                name,
                description
            })

            console.log("Created successfully:", response.data);

            onCreated(response.data.data);


            setName("");
            setDescription("");
        } catch (error) {
            console.error("create error", error);

            if (axios.isAxiosError(error)) {
                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Something went wrong"
                );
            } else {
                setError("An unexpected error occured")
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border p-5">
            <h2 className="text-lg font-semibold">
                Create Knowledge Base
            </h2>

            <div>
                <label htmlFor="name">Name</label>
                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. React Documentation"
                    className="mt-1 w-full rounded-md border p-2"
                    required
                />
            </div>

            <div>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Describe your knowledge base..."
                    className="mt-1 w-full rounded-md border p-2"
                    rows={3}
                />
            </div>
            {error && (
                <p className="text-sm text-red-500">{error}</p>
            )}
            <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-50"
            >
                {loading ? "Creating..." : "Create Knowledge Base"}
            </button>
        </form>

    );
}
