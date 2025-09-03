"use client";
import { useState } from "react";

export default function NewPostForm({ onSubmit }: { onSubmit: (title: string, content: string) => void }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                onSubmit(title, content);
                setTitle("");
                setContent("");
            }}
            className="bg-white shadow-md rounded-xl p-4 mb-6"
        >
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Post title"
                className="w-full p-2 mb-2 border rounded"
            />
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full p-2 mb-2 border rounded"
            />
            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
                Post
            </button>
        </form>
    );
}
