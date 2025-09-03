"use client";

import {
  addComment,
  downVoteComment,
  fetchComments,
  getCommentAddress,
  getPostAddress,
  getProvider,
  upVoteComment,
} from "@/app/services/blockchain";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import React from "react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Comment } from "@/app/utils/types";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { FaRegComment } from "react-icons/fa";
import { ImSpinner2 } from "react-icons/im";
import { IoArrowUpOutline, IoArrowDownOutline } from "react-icons/io5";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/shadcn-io/spinner";

interface Props {
  params: {
    community: string;
    postId: string;
  };
}

export default function PostsDetailPage({ params }: Props) {
  const { community, postId } = React.use(params);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingUpvote, setLoadingUpvote] = useState<string | null>(null);
  const [loadingDownvote, setLoadingDownvote] = useState<string | null>(null);

  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const program = useMemo(
    () => getProvider(publicKey, signTransaction, sendTransaction),
    [publicKey, signTransaction, sendTransaction]
  );

  const handleSubmitComment = async (comment: string) => {
    if (!program || !publicKey) return;
    setIsSubmitting(true);
    const postPDA = new PublicKey(postId);

    await toast.promise(
      new Promise<void>(async (resolve, reject) => {
        try {
          const tx = await addComment(comment, program, publicKey, postPDA);
          resolve(tx);
          toast.success(`${community} comment created successfully`);
          setIsSubmitting(false);
        } catch (e) {
          setIsSubmitting(false);
          reject(e);
          toast.error(
            `An error occurred when adding your comment. Please try again later.`
          );
        }
      }),
      {
        pending: "Approve transaction...",
        success: "Transaction successful...",
        error: "Encountered error...",
      }
    );
  };

  const handleUpvoteComment = async (commentPDA: PublicKey) => {
    if (!program || !publicKey) return;
    setLoadingUpvote(commentPDA.toBase58());
    await upVoteComment(commentPDA, publicKey, program)
      .then((res) => {
        setComments((prevComments) =>
          prevComments.map((c) => {
            if (c.id.equals(commentPDA)) {
              return { ...c, upVotes: c.upVotes + 1 };
            }
            return c;
          })
        );
      })
      .catch((e) => {})
      .finally(() => {
        setLoadingUpvote(null);
      });
  };

  const handleDownvoteComment = async (commentPDA: PublicKey) => {
    if (!program || !publicKey) return;
    setLoadingUpvote(commentPDA.toBase58());
    await downVoteComment(commentPDA, publicKey, program)
      .then((res) => {
        setComments((prevComments) =>
          prevComments.map((c) => {
            if (c.id.equals(commentPDA)) {
              return { ...c, downVotes: c.downVotes + 1 };
            }
            return c;
          })
        );
      })
      .catch((e) => {})
      .finally(() => {
        setLoadingUpvote(null);
      });
  };

  useEffect(() => {
    if (!program) return;
    const postPDA = new PublicKey(postId);

    const loadData = async () => {
      const comments = await fetchComments(program);
      const mappedComments = comments.map((t: any) => {
        const [commentPDA] = getCommentAddress(
          t.account.author,
          t.account.content,
          t.account.post,
          program.programId
        );
        return {
          id: commentPDA,
          content: t.account.content,
          author: t.account.author,
          post: t.account.post,
          upVotes: t.account.upVotes.toNumber(),
          downVotes: t.account.downVotes.toNumber(),
        };
      });
      const postComments = mappedComments.filter(
        (c) => c.post.toBase58() === postPDA.toBase58()
      );
      setComments(postComments);
    };

    loadData();
  }, [program]);

  return (
    <div className="p-6">
      <div className="p-6">
        <h2 className="font-bold text-xl mb-2">Comment on Post</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!comment.trim()) return;
            await handleSubmitComment(comment);
            setComment("");
          }}
          className="bg-white shadow-md rounded-xl p-4 mb-6"
        >
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="add your comment here"
          />
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex flex-row justify-items-end bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] py-4 rounded-sm font-bold mt-4"
          >
            {isSubmitting ? <Spinner variant="circle" className="w-10" /> : ""}
            {isSubmitting ? "Adding Comment" : "Add Comment"}
          </Button>
        </form>
        <div className="flex flex-col gap-4 w-full">
          {comments.map((c) => (
            <Card className="w-full" key={c.id.toBase58()}>
              <CardHeader>
                <CardTitle></CardTitle>
                <CardDescription>{c.content}</CardDescription>
                <CardAction>
                  {/* <Button variant="link">Sign Up</Button> */}
                </CardAction>
              </CardHeader>
              <CardContent></CardContent>
              <CardFooter className="flex-row gap-2 space-x-4">
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  {loadingUpvote === c.id.toBase58() ? (
                    <ImSpinner2 className="animate-spin text-gray-500" />
                  ) : (
                    <IoArrowUpOutline
                      onClick={() => handleUpvoteComment(c.id)}
                      className="cursor-pointer"
                    />
                  )}
                  <span className="text-gray-400 text-sm">{c.upVotes}</span>
                </div>
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  {loadingDownvote === c.id.toBase58() ? (
                    <ImSpinner2 className="animate-spin text-gray-500" />
                  ) : (
                    <IoArrowDownOutline
                      className={`${
                        loadingDownvote === c.id.toBase58()
                          ? "text-gray-300 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                      onClick={() => {
                        if (loadingDownvote !== c.id.toBase58()) {
                          handleDownvoteComment(c.id);
                        }
                      }}
                    />
                  )}
                  <span className="text-gray-400 text-sm">{c.downVotes}</span>
                </div>
                <div className="flex flex-row gap-1 space-x-1 justify-between">
                  <FaRegComment />
                  <span className="text-gray-400 text-sm">0</span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
