"use client";
import { useState } from "react";
import Post from "./components/Post";
import { PostType } from "./utils/types";


export default function Home() {
    const [posts, setPosts] = useState<PostType[]>([]);

    return (
        <main className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-2xl mx-auto">
                <div className="space-y-4">
                    {posts.map((post) => (
                        <Post key={post.id} {...post} />
                    ))}
                </div>
            </div>
        </main>
    );
}
