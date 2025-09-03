import {
  createPost,
  downVotePost,
  fetchPosts,
  getUserVote,
  upVotePost,
} from "@/app/services/blockchain";
import { Reddit } from "@/app/services/reddit";
import { Post } from "@/app/utils/types";
import { Program } from "@coral-xyz/anchor";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PublicKey } from "@solana/web3.js";

interface PostSliceState {
  isLoading: boolean;
  currentPost: Post | undefined;
  posts: Post[];
  error: string;
}

const initialPostState: PostSliceState = {
  isLoading: false,
  currentPost: undefined,
  posts: [],
  error: "",
};

export const createNewPost = createAsyncThunk<
  Post,
  {
    title: string;
    content: string;
    author: PublicKey;
    communityPDA: PublicKey;
    program: Program<Reddit>;
  }
>("post/create", async ({ title, content, author, communityPDA, program }) => {
  try {
    return await createPost(title, content, program, author, communityPDA);
  } catch (err) {
    throw err;
  }
});

export const votePostThunk = createAsyncThunk<
  {
    postId: string;
    previousVote: "UpVote" | "DownVote" | "None";
    newVote: "UpVote" | "DownVote" | "None";
  },
  {
    postId: string;
    voter: PublicKey;
    program: Program<Reddit>;
    voteType: "UpVote" | "DownVote";
  }
>("posts/vote", async ({ postId, voter, program, voteType }) => {
  const postPDA = new PublicKey(postId);

  let oldVote: "UpVote" | "DownVote" | "None" = "None";
  try {
    const userVoteBefore: any = await getUserVote(postPDA, voter, program);
    oldVote = userVoteBefore?.voteType ?? "None";
  } catch {}

  if (voteType === "UpVote") {
    await upVotePost(postPDA, voter, program);
  } else {
    await downVotePost(postPDA, voter, program);
  }

  let newVote: "UpVote" | "DownVote" | "None" = "None";
  try {
    const userVoteAfter: any = await getUserVote(postPDA, voter, program);
    newVote = userVoteAfter?.voteType ?? "None";
  } catch {}

  return { postId, previousVote: oldVote, newVote };
});

export const fetchAllPosts = createAsyncThunk<
  Post[],
  { program: Program<Reddit> }
>("post/all", async ({ program }) => {
  try {
    const posts = await fetchPosts(program);
    return posts
      .map((t: any) => {
        return {
          id: t.publicKey?.toBase58() ?? "",
          title: t.account.title,
          content: t.account.content,
          author: t.account.author.toBase58(),
          community: t.account.community.toBase58(),
          upVotes: t.account.upVotes.toNumber(),
          downVotes: t.account.downVotes.toNumber(),
          createdAt: t.account.createdAt.toNumber(),
          bump: t.account.bump,
        } as Post;
      })
      .filter((post) => post !== null); // Remove null entries
  } catch (err) {
    throw err;
  }
});

const postSlice = createSlice({
  name: "post",
  initialState: initialPostState,
  reducers: {
    setCurrentPost: (state, action: PayloadAction<Post | undefined>) => {
      state.currentPost = action.payload;
    },
    addPost: (state, action: PayloadAction<Post>) => {
      state.posts.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // add post
      .addCase(createNewPost.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(createNewPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts.push(action.payload);
        state.error = "";
      })
      .addCase(createNewPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = "an error occurred when adding post";
      })

      // fetch communities
      .addCase(fetchAllPosts.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchAllPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload;
        state.error = "";
      })
      .addCase(fetchAllPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = "an error occurred when fetching commumities";
      })
      .addCase(votePostThunk.fulfilled, (state, action) => {
        const { postId, previousVote, newVote } = action.payload;
        const post = state.posts.find((p) => p.id === postId);
        if (!post) return;

        // revert old vote
        if (previousVote === "UpVote") post.upVotes -= 1;
        if (previousVote === "DownVote") post.downVotes -= 1;

        // apply new vote
        if (newVote === "UpVote") post.upVotes += 1;
        if (newVote === "DownVote") post.downVotes += 1;
      });
  },
});

export const { setCurrentPost, addPost } = postSlice.actions;
export default postSlice.reducer;
