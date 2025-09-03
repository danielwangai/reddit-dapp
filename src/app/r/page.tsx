"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { getProvider } from "@/app/services/blockchain";
import { useWallet } from "@solana/wallet-adapter-react";
import { AppDispatch, RootState } from "@/state/store";
import { useDispatch, useSelector } from "react-redux";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { CreateCommunity } from "../components/CreateCommunity";

export default function CommunitiesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const communities = useSelector(
    (state: RootState) => state.community.communities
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
    if (!program) return;
  }, [program, dispatch]);

  return (
    <div className="p-6">
      <div className="flex flex-row justify-between">
        <h1 className="text-2xl font-bold mb-4">Communities</h1>
        <CreateCommunity />
      </div>
      <div>
        {isLoading ? (
          <div className="flex justify-center my-50">
            <Spinner variant="circle" className="w-10" />
            <span className="font-bold text-xl ml-4">Loading...</span>
          </div>
        ) : (
          <ul className="space-y-2">
            {communities && communities.map((community) =>
              community ? (
                <li key={community.id}>
                  <Link
                    href={`/r/${community.name}`}
                    className="text-blue-600 hover:underline"
                  >
                    r/{community.name}
                  </Link>
                </li>
              ) : (
                <p key={Math.random()}>{``}</p>
              )
            )}

            {/* {communities.map((community) => {
                            console.log("community here: ", comm)
                        })} */}
          </ul>
        )}
      </div>
    </div>
  );
}
