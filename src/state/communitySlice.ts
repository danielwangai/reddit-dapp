import {
  createCommunity,
  createPost,
  fetchCommunities,
  fetchFollowedCommunities,
  getCommunityAddress,
} from "@/app/services/blockchain";
import { Reddit } from "@/app/services/reddit";
import { Community, Post } from "@/app/utils/types";
import { Program } from "@coral-xyz/anchor";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PublicKey } from "@solana/web3.js";

interface CommunitySliceState {
  isLoading: boolean;
  communities: Community[];
  followedCommunities: Community[];
  currentCommunity: Community | undefined;
  posts: Post[];
  error: string;
}

const initialCommunityState: CommunitySliceState = {
  isLoading: false,
  communities: [],
  followedCommunities: [],
  currentCommunity: undefined,
  posts: [],
  error: "",
};

export const createNewCommunity = createAsyncThunk<
  Community,
  { name: string; program: Program<Reddit>; creator: PublicKey }
>("community/create", async ({ name, program, creator }) => {
  try {
    const community = await createCommunity(name, program, creator);
    if (!community) {
      throw new Error("Failed to create community");
    }

    return community;
  } catch (err) {
    throw err;
  }
});

export const fetchAllCommunities = createAsyncThunk<
  Community[],
  { program: Program<Reddit> }
>("community/all", async ({ program }) => {
  try {
    const communities = await fetchCommunities(program);
    return communities
      .map((t: any) => {
        return {
          id: t.publicKey.toBase58(),
          name: t.account.name,
          creator: t.account.creator.toBase58(),
          followers: t.account.followers.toNumber(),
          bump: t.account.bump,
        } as Community;
      })
      .filter((community) => community !== null); // Remove null entries
  } catch (err) {
    throw err;
  }
});

export const getFollowedCommunities = createAsyncThunk<
  Community[],
  { program: Program<Reddit>, user:  PublicKey}
>("community/followed", async ({ program, user }) => {
  try {
    return await fetchFollowedCommunities(program, user);
  } catch (err) {
    throw err;
  }
});

const communitySlice = createSlice({
  name: "community",
  initialState: initialCommunityState,
  reducers: {
    addCommunity: (state, action: PayloadAction<Community>) => {
      if (action.payload) {
        state.communities.push(action.payload);
      }
    },
    getAllCommunities: (state, action: PayloadAction<Community>) => {
      state.communities = action.payload;
    },
    setCurrentCommunity: (
      state,
      action: PayloadAction<Community | undefined>
    ) => {
      state.currentCommunity = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createNewCommunity.pending, (state, action) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(createNewCommunity.fulfilled, (state, action) => {
        state.isLoading = false;
        state.communities.push(action.payload);
        state.error = "";
      })
      .addCase(createNewCommunity.rejected, (state, action) => {
        state.isLoading = false;
        state.error = "an error occurred when creating a commumity";
      })
      // fetch communities
      .addCase(fetchAllCommunities.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchAllCommunities.fulfilled, (state, action) => {
        state.isLoading = false;
        state.communities = action.payload;
        state.error = "";
      })
      .addCase(fetchAllCommunities.rejected, (state, action) => {
        state.isLoading = false;
        state.error = "an error occurred when fetching commumities";
      })
      // fetch followed communities
      .addCase(getFollowedCommunities.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(getFollowedCommunities.fulfilled, (state, action) => {
        state.isLoading = false;
        state.followedCommunities = action.payload;
        state.error = "";
      })
      .addCase(getFollowedCommunities.rejected, (state, action) => {
        state.isLoading = false;
        state.error = "an error occurred when fetching followed commumities";
      })
  },
});

export const { addCommunity, getAllCommunities, setCurrentCommunity } =
  communitySlice.actions;
export default communitySlice.reducer;
