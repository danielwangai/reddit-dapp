import { PublicKey } from "@solana/web3.js";

export interface Community {
    id: string,
    name: string,
    creator: string,
    followers: number,
    bump: number,
}

export interface Post {
    id: string,
    title: string;
    content: string;
    author: string;
    community: string;
    upVotes: number;
    downVotes: number;
    createdAt: number;
    bump: number;
}

export interface Comment {
    id: PublicKey,
    content: string,
    author: PublicKey,
    post: PublicKey,
    upVotes: number,
    downVotes: number,
}
