"use client";
import Link from "next/link";
import { IoHomeOutline } from "react-icons/io5";
import { GiBookCover } from "react-icons/gi";
import { useEffect, useMemo, useState } from "react";
import {
  fetchFollowedCommunities,
  getProvider,
} from "@/app/services/blockchain";
import { useWallet } from "@solana/wallet-adapter-react";
import { Community } from "@/app/utils/types";
import {
  fetchAllCommunities,
  getFollowedCommunities,
} from "@/state/communitySlice";
import { AppDispatch, RootState } from "@/state/store";
import { useDispatch, useSelector } from "react-redux";
import { Spinner } from "@/components/ui/shadcn-io/spinner";

export default function Sidebar() {
  const dispatch = useDispatch<AppDispatch>();
  const communities = useSelector(
    (state: RootState) => state.community.communities
  );
  const followedCommunities = useSelector(
    (state: RootState) => state.community.followedCommunities
  );
  const isLoading = useSelector(
    (state: RootState) => state.community.isLoading
  );
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const program = useMemo(
    () => getProvider(publicKey, signTransaction, sendTransaction),
    [publicKey, signTransaction, sendTransaction]
  );
  useEffect(() => {
    if (!program || !publicKey) return;

    dispatch(fetchAllCommunities({ program }));
    dispatch(getFollowedCommunities({ program, user: publicKey }));
  }, [program, publicKey, dispatch]);

  if (!communities || communities.length === 0) {
    // Handle the case where communities are empty or undefined
    return <div>No communities available</div>;
  }

  return (
    <aside className="fixed top-0 left-0 w-64 h-screen bg-white shadow-md p-4 hidden md:block space-y-8">
      <div className="text-xl font-bold text-[#ff4500]">
        <Link href={"/"}>Reddit</Link>
      </div>
      {/* Quick Links */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          Quick Links
        </h3>
        <ul className="space-y-2 text-sm">
          <li className="flex flex-row">
            <Link
              href="/r"
              className="flex flex-row items-center gap-2  hover:underline"
            >
              <IoHomeOutline />
              <span>Home</span>
            </Link>
          </li>
        </ul>
      </div>

      {/* my communities */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          My Communities
        </h3>
        {followedCommunities.length > 0 ? (
          <ul className="text-sm text-gray-600 divide-y divide-gray-200">
            {followedCommunities.map((community) => {
              if (!community || !community.name) return null;
              return (
                <li
                  key={community.id}
                  className="hover:bg-gray-100 transition-colors"
                >
                  <Link
                    href={`/r/${community.name}`}
                    className="flex items-center gap-2 py-2"
                  >
                    <span className="font-medium">r/{community.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-gray-400 italic text-xs">
            you have not followed any communities yet. Explore communities below
          </p>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          Explore Communities
        </h3>
        {isLoading ? (
          <div className="flex justify-center my-10">
            <Spinner variant="circle" className="w-10" />
          </div>
        ) : (
          <ul className="text-sm text-gray-600 divide-y divide-gray-200">
            {communities.map((community) => {
              if (!community || !community.name) return null;
              return (
                <li
                  key={community.id}
                  className="hover:bg-gray-100 transition-colors"
                >
                  <Link
                    href={`/r/${community.name}`}
                    className="flex items-center gap-2 py-2"
                  >
                    <span className="font-medium">r/{community.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
