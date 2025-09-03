import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createNewPost, fetchAllPosts } from "@/state/postSlice";
import { AppDispatch, RootState } from "@/state/store";
import { useWallet } from "@solana/wallet-adapter-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getProvider } from "../services/blockchain";
import { Spinner } from "@/components/ui/shadcn-io/spinner";
import { Textarea } from "@/components/ui/textarea";
import { PublicKey } from "@solana/web3.js";
import { Community } from "../utils/types";

export function CreatePost({
  currentCommunity,
}: {
  currentCommunity: Community;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector(
    (state: RootState) => state.community.isLoading
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  // dialog open/close
  const [open, setOpen] = useState(false);
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const program = useMemo(
    () => getProvider(publicKey, signTransaction, sendTransaction),
    [publicKey, signTransaction, sendTransaction]
  );

  const handleCreatePost = async () => {
    if (!publicKey || !program) return toast.warn("please connect your wallet");
    if (!currentCommunity) return toast.warn("No community selected");
    setIsSubmitting(true);

    try {
      const author = publicKey;
      await dispatch(
        createNewPost({
          title,
          content,
          author,
          communityPDA: new PublicKey(currentCommunity.id),
          program,
        })
      ).unwrap();

      toast.success("Post created!");
      setTitle("");
      setContent("");
      setOpen(false); // close only after success
      setIsSubmitting(false);
      // await dispatch(fetchAllPosts({ program }));
    } catch (e) {
      setIsSubmitting(false);
      console.error("Error creating post:", e);
      toast.error(
        "An error occurred when creating your post. Please try again later."
      );
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          disabled={isLoading}
          className="flex flex-row justify-items-end bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] py-4 rounded-sm font-bold"
        >
          {isLoading ? <Spinner variant="circle" className="w-10" /> : ""}
          Create Post
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Share your thoughts</DialogTitle>
          <DialogDescription>
            {/* Make changes to your profile here. Click save when you&apos;re done. */}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Label htmlFor="title-id">Title</Label>
          <Input
            id="title-id"
            name="title"
            placeholder="post title"
            disabled={isSubmitting}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Label htmlFor="content-id">Content</Label>
          <Textarea
            id="content-id"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full p-2 mb-2 border rounded"
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] py-3 rounded-sm font-bold"
            onClick={(e) => {
              console.log("ck=lick");
              e.preventDefault();
              handleCreatePost();
            }}
            disabled={isSubmitting || title === "" || content === ""}
          >
            {isSubmitting ? <Spinner variant="circle" className="w-10" /> : ""}
            {isSubmitting ? "Creating Post" : "Create Post"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
