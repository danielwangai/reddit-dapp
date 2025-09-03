"use client";

import { CreatePost } from "@/app/components/CreatePost";
import {
  getProvider,
  getCommunityAddress,
  isFollowingCommunity,
  followCommunity,
} from "@/app/services/blockchain";
import { Community } from "@/app/utils/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { fetchAllPosts, votePostThunk } from "@/state/postSlice";
import { AppDispatch, RootState } from "@/state/store";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FaRegComment } from "react-icons/fa";
import { ImSpinner2 } from "react-icons/im";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import { IoArrowUpOutline, IoArrowDownOutline } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

export default function CommunityPage() {
  const params = useParams<{ community: string }>();
  const communityName = decodeURIComponent(params.community);
  const dispatch = useDispatch<AppDispatch>();
  const communities = useSelector(
    (state: RootState) => state.community.communities
  );
  const isLoading = useSelector(
    (state: RootState) => state.community.isLoading
  );
  const [currentCommunity, setCurrentCommunity] = useState<Community>();
  const isPostLoading = useSelector((state: RootState) => state.post.isLoading);
  const posts = useSelector((state: RootState) => state.post.posts);
  const communityPosts = useMemo(() => {
    if (!currentCommunity) return [];
    return posts.filter(
      (p) => p && p.community === currentCommunity.id
    );
  }, [posts, currentCommunity]);

  const [loadingUpvote, setLoadingUpvote] = useState<string | null>(null);
  const [loadingDownvote, setLoadingDownvote] = useState<string | null>(null);
  const [following, setFollowing] = useState<boolean>(false);
  const [followInProgress, setFollowInProgress] = useState<boolean>(false);

  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const program = useMemo(
    () => getProvider(publicKey, signTransaction, sendTransaction),
    [publicKey, signTransaction, sendTransaction]
  );

  const handleVote = async (
    postId: string,
    voter: string,
    voteType: "UpVote" | "DownVote"
  ) => {
    try {
      if (voteType === "UpVote") setLoadingUpvote(postId);
      if (voteType === "DownVote") setLoadingDownvote(postId);

      await dispatch(
        votePostThunk({
          postId,
          voter: new PublicKey(voter),
          program: program,
          voteType,
        })
      ).unwrap();
    } catch (err) {
      console.error("Vote error:", err);
      toast.error("Failed to submit vote, please try again.");
    } finally {
      if (voteType === "UpVote") setLoadingUpvote(null);
      if (voteType === "DownVote") setLoadingDownvote(null);
    }
  };

  const isFollowing = async () => {
    if (!program || !publicKey || !currentCommunity) return;
    const [communityPDA] = getCommunityAddress(
      communityName,
      new PublicKey(currentCommunity?.creator),
      program
    );

    const isFollow = await isFollowingCommunity(
      publicKey,
      communityPDA,
      program
    );
    setFollowing(isFollow);
  };

  const handleFollowCommunity = async () => {
    if (!program || !publicKey) return;

    setFollowInProgress(true);
    try {
      const [communityPDA] = getCommunityAddress(
        communityName,
        new PublicKey(currentCommunity.creator),
        program
      );
      await followCommunity(publicKey, communityPDA, program);
      setFollowing(true);
      toast.success(`You are now following r/${communityName}`);
    } catch (error) {
      console.error(error);
      toast.error(
        "An error occurred while following this community. Please try again later."
      );
    } finally {
      setFollowInProgress(false);
    }
  };

  useEffect(() => {
    if (!program || !publicKey) return;

    dispatch(fetchAllPosts({ program }));

    const current = communities.find((c) => c.name === communityName);
    setCurrentCommunity(current);
  }, [program, publicKey, communities, communityName, dispatch]);

  // 2. Check follow status whenever currentCommunity changes
  useEffect(() => {
    if (!program || !publicKey || !currentCommunity) return;

    const checkFollowing = async () => {
      const [communityPDA] = getCommunityAddress(
        communityName,
        new PublicKey(currentCommunity.creator),
        program
      );

      const isFollow = await isFollowingCommunity(
        publicKey,
        communityPDA,
        program
      );
      setFollowing(isFollow);
    };

    checkFollowing();
  }, [program, publicKey, currentCommunity, communityName]);

  return (
    <div className="p-6">
      <div className="flex flex-row justify-between items-center bg-white sticky top-16 z-10 py-4 border-b">
        <div className="flex flex-row items-center">
          <h1 className="text-2xl font-bold mr-2">{/* this one */}
            r/{decodeURIComponent(communityName)}
          </h1>
          <div className="flex items-center gap-2">
            {following ? (
              <Badge
                variant="secondary"
                className="bg-blue-500 text-white dark:bg-blue-600"
              >
                <IoIosCheckmarkCircleOutline />
                following
              </Badge>
            ) : (
              <button
                onClick={handleFollowCommunity}
                disabled={followInProgress || following}
                className={`flex items-center px-4 py-2 rounded-lg text-white ${
                  followInProgress || following
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {followInProgress && (
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                )}
                {following ? "Following" : "Follow"}
              </button>
            )}
          </div>
        </div>
        <CreatePost currentCommunity={currentCommunity} />
      </div>
      <div className="flex flex-col gap-4 w-full mt-20">
        {isPostLoading ? (
          <div className="flex justify-center mt-20">
            <ImSpinner2 className="animate-spin text-gray-500 text-4xl" />
          </div>
        ) : communityPosts.length > 0 ? (
          communityPosts.map((p) => (
            <Card className="w-full hover:bg-gray-50" key={p.id}>
              <Link href={`/r/${communityName}/posts/${p.id}`}>
                <CardHeader>
                  <CardTitle>{p.title}</CardTitle>
                  <CardDescription>{p.content}</CardDescription>
                </CardHeader>
              </Link>
              <CardFooter className="flex-row gap-2 space-x-4">
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  {loadingUpvote === p.id ? (
                    <ImSpinner2 className="animate-spin text-gray-500" />
                  ) : (
                    <IoArrowUpOutline
                      onClick={() => handleVote(p.id, p.author, "UpVote")}
                      className="cursor-pointer"
                    />
                  )}
                  <span className="text-gray-400 text-sm">{p.upVotes}</span>
                </div>
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  {loadingDownvote === p.id ? (
                    <ImSpinner2 className="animate-spin text-gray-500" />
                  ) : (
                    <IoArrowDownOutline
                      onClick={() => handleVote(p.id, p.author, "DownVote")}
                      className="cursor-pointer"
                    />
                  )}

                  <span className="text-gray-400 text-sm">{p.downVotes}</span>
                </div>
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  <FaRegComment />
                  <span className="text-gray-400 text-sm">0</span>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="flex justify-center mt-20">
            <span className="text-gray-400 font-bold">
              r/{decodeURIComponent(communityName)} has no posts yet
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
