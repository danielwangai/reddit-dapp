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
import { createNewCommunity } from "@/state/communitySlice";
import { AppDispatch, RootState } from "@/state/store";
import { useWallet } from "@solana/wallet-adapter-react";
import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getProvider } from "../services/blockchain";
import { Spinner } from "@/components/ui/shadcn-io/spinner";

export function CreateCommunity() {
  const dispatch = useDispatch<AppDispatch>();
  const [communityName, setCommunityName] = useState("");
  const isLoading = useSelector(
    (state: RootState) => state.community.isLoading
  );
  // dialog open/close
  const [open, setOpen] = useState(false);
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const program = useMemo(
    () => getProvider(publicKey, signTransaction, sendTransaction),
    [publicKey, signTransaction, sendTransaction]
  );
  const handleCreateCommunity = async (name: string) => {
    if (!publicKey || !program) return toast.warn("please connect your wallet");
    try {
      setOpen(false);
      const creator = publicKey;
      await dispatch(createNewCommunity({ name, program, creator }));
    } catch (e) {
      toast.error(
        `An error occurred when creating your community. Please try again later.`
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
          className="bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] py-4 rounded-sm font-bold"
        >
          {isLoading ? <Spinner variant="circle" className="w-10" /> : ""}
          Create Community
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create a new community</DialogTitle>
          <DialogDescription>
            {/* Make changes to your profile here. Click save when you&apos;re done. */}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Label htmlFor="communityName">Name</Label>
          <Input
            id="communityName"
            name="name"
            placeholder="community name"
            disabled={isLoading}
            onChange={(e) => setCommunityName(e.target.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] py-3 rounded-sm font-bold"
            onClick={(e) => {
              e.preventDefault();
              handleCreateCommunity(communityName);
            }}
            disabled={isLoading || communityName === ""}
          >
            Create Community
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
