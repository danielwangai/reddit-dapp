"use client";
import { useState } from "react";
import { ArrowUp, ArrowDown, MessageSquare } from "lucide-react";

interface PostProps {
    title: string;
    content: string;
    author: string;
}

export default function Post({ title, content, author }: PostProps) {
    const [votes, setVotes] = useState(0);
    const [userVote, setUserVote] = useState<"up" | "down" | null>(null);

    const handleVote = (type: "up" | "down") => {
        if (userVote === type) {
            // remove vote
            setUserVote(null);
            setVotes(type === "up" ? votes - 1 : votes + 1);
        } else {
            // switch or cast new vote
            if (userVote === "up") setVotes(votes - 2);
            else if (userVote === "down") setVotes(votes + 2);
            else setVotes(type === "up" ? votes + 1 : votes - 1);
            setUserVote(type);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-md p-4 flex gap-4">
            {/* Votes */}
            <div className="flex flex-col items-center">
                <button
                    onClick={() => handleVote("up")}
                    className={`p-1 rounded ${userVote === "up" ? "text-orange-500" : "text-gray-400"}`}
                >
                    <ArrowUp />
                </button>
                <span className="font-bold">{votes}</span>
                <button
                    onClick={() => handleVote("down")}
                    className={`p-1 rounded ${userVote === "down" ? "text-blue-500" : "text-gray-400"}`}
                >
                    <ArrowDown />
                </button>
            </div>

            {/* Post Content */}
            <div className="flex-1">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-sm text-gray-700">{content}</p>
                <div className="flex items-center gap-4 mt-2 text-gray-500 text-sm">
                    <span>by {author}</span>
                    <button className="flex items-center gap-1 hover:text-black">
                        <MessageSquare size={16} /> 12 comments
                    </button>
                </div>
            </div>
        </div>
    );
}
