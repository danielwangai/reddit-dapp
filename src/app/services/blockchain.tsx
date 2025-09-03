import { AnchorProvider, Program, Wallet } from "@coral-xyz/anchor";
import {
  Connection,
  PublicKey,
  SystemProgram,
  TransactionSignature,
} from "@solana/web3.js";
import { getClusterURL } from "@/app/utils/helpers";
import { Reddit } from "@/app/services/reddit";
import idl from "@/app/services/reddit.json";
import crypto from "crypto";

const POST_SEED = "post";
const COMMUNITY_SEED = "community";
const POST_VOTE_SEED = "post_vote";
const COMMENT_SEED = "comment";
const COMMENT_VOTE_SEED = "comment_vote";
const FOLLOW_COMMUNITY_SEED = "follow_community";

let tx: any;
const CLUSTER: string = process.env.NEXT_PUBLIC_CLUSTER || "devnet";
const RPC_URL: string = getClusterURL(CLUSTER);

export const getProvider = (
  publicKey: PublicKey | null,
  signTransaction: any,
  sendTransaction: any
): Program<Reddit> | null => {
  if (!publicKey || !signTransaction) {
    return null;
  }

  const connection = new Connection(RPC_URL, "confirmed");
  const provider = new AnchorProvider(
    connection,
    { publicKey, signTransaction, sendTransaction } as unknown as Wallet,
    { commitment: "processed" }
  );

  return new Program<Reddit>(idl as any, provider);
};

export const getProviderReadonly = (): Program<Reddit> => {
  const connection = new Connection(RPC_URL, "confirmed");

  const wallet = {
    publicKey: PublicKey.default,
    signTransaction: async () => {
      throw new Error("Read-only provider cannot sign transactions.");
    },
    signAllTransaction: async () => {
      throw new Error("Read-only provider cannot sign transactions.");
    },
  };

  const provider = new AnchorProvider(connection, wallet as unknown as Wallet, {
    commitment: "processed",
  });

  return new Program<Reddit>(idl as any, provider);
};

export const createCommunity = async (
  name: string,
  program: Program<Reddit>,
  creator: PublicKey
): Promise<TransactionSignature> => {
  const [pda] = getCommunityAddress(name, creator, program);

  tx = await program.methods
    .createNewCommunity(name)
    .accounts({
      creator: creator,
      community: pda,
      systemProgram: SystemProgram.programId,
    })
    // .signers([publicKey])
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const createPost = async (
  title: string,
  content: string,
  program: Program<Reddit>,
  author: PublicKey,
  community: PublicKey
): Promise<TransactionSignature> => {
  let hexString = crypto
    .createHash("sha256")
    .update(title, "utf-8")
    .digest("hex");
  let titleSeed = Uint8Array.from(Buffer.from(hexString, "hex"));

  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from(POST_SEED),
      titleSeed,
      author.toBuffer(),
      community.toBuffer(),
    ],
    program.programId
  );

  tx = await program.methods
    .createNewPost(title, content)
    .accounts({
      author: author,
      post: pda,
      community: community,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const addComment = async (
  comment: string,
  program: Program<Reddit>,
  author: PublicKey,
  post: PublicKey
): Promise<TransactionSignature> => {
  const [commentPDA] = getCommentAddress(
    author,
    comment,
    post,
    program.programId
  );

  tx = await program.methods
    .addComment(comment)
    .accounts({
      author: author,
      comment: commentPDA,
      post: post,
      systemProgram: SystemProgram.programId,
    })
    // .signers([author])
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const upVotePost = async (
  post: PublicKey,
  voter: PublicKey,
  program: Program<Reddit>
): Promise<TransactionSignature> => {
  const [pda] = getPostVoteAddress(voter, post, program.programId);

  tx = await program.methods
    .upvotePost()
    .accounts({
      voter: voter,
      vote: pda,
      post: post,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const downVotePost = async (
  post: PublicKey,
  voter: PublicKey,
  program: Program<Reddit>
): Promise<TransactionSignature> => {
  const [pda] = getPostVoteAddress(voter, post, program.programId);

  tx = await program.methods
    .downvotePost()
    .accounts({
      voter: voter,
      vote: pda,
      post: post,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const getUserVote = async (
  post: PublicKey,
  voter: PublicKey,
  program: Program<Reddit>
): Promise<{ voteType: "UpVote" | "DownVote" | "None" } | null> => {
  const [pda] = getPostVoteAddress(voter, post, program.programId);
  try {
    const voteAccount = await program.account.postVote.fetch(pda);
    return { voteType: voteAccount.voteType }; // "UpVote" | "DownVote" | "None"
  } catch (e) {
    // PDA doesn’t exist yet → no vote cast
    throw e;
  }
};

export const upVoteComment = async (
  comment: PublicKey,
  voter: PublicKey,
  program: Program<Reddit>
): Promise<TransactionSignature> => {
  const [pda] = getCommentVoteAddress(voter, comment, program.programId);

  tx = await program.methods
    .upvoteComment()
    .accounts({
      voter: voter,
      vote: pda,
      comment: comment,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const downVoteComment = async (
  comment: PublicKey,
  voter: PublicKey,
  program: Program<Reddit>
): Promise<TransactionSignature> => {
  const [pda] = getCommentVoteAddress(voter, comment, program.programId);

  tx = await program.methods
    .downvoteComment()
    .accounts({
      voter: voter,
      vote: pda,
      comment: comment,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const followCommunity = async (
  follower: PublicKey,
  community: PublicKey,
  program: Program<Reddit>
): Promise<TransactionSignature> => {
  const [pda] = getCommunityFollowAddress(
    follower,
    community,
    program.programId
  );

  tx = await program.methods
    .followNewCommunity()
    .accounts({
      follower: follower,
      communityFollow: pda,
      followedCommunity: community,
      systemProgram: SystemProgram.programId,
    })
    .rpc();

  const connection = new Connection(
    program.provider.connection.rpcEndpoint,
    "confirmed"
  );

  await connection.confirmTransaction(tx, "finalized");
  return tx;
};

export const isFollowingCommunity = async (
  follower: PublicKey,
  community: PublicKey,
  program: Program<Reddit>
): Promise<boolean> => {
  const [pda] = getCommunityFollowAddress(
    follower,
    community,
    program.programId
  );

  try {
    const account = await program.account.communityFollow.fetch(pda);
    return !!account; // true if account exists
  } catch (err) {
    // Anchor throws if the account does not exist
    return false;
  }
};

export const fetchCommunities = async (
  program: Program<Reddit>
): Promise<Reddit[]> => {
  return await program.account.community.all();
};

export const fetchPosts = async (
  program: Program<Reddit>
): Promise<Reddit[]> => {
  return await program.account.post.all();
};

export const fetchPostsByCommunity = async (
  program: Program<Reddit>,
  community: PublicKey
) => {
  return await program.account.post.all([
    {
      memcmp: {
        offset: 8 + 32 + 32, // adjust based on your actual struct layout
        bytes: community.toBase58(),
      },
    },
  ]);
};

export async function fetchFollowedCommunities(
  program: Program<Reddit>,
  user: PublicKey
) {
  const follows = await program.account.communityFollow.all([
    {
      memcmp: {
        offset: 8, // skip account discriminator
        bytes: user.toBase58(),
      },
    },
  ]);

  // For each follow record, fetch the actual Community account
  const communities = await Promise.all(
    follows.map(async (f) => {
      const communityPk = f.account.community;
      const communityAccount = await program.account.community.fetch(
        communityPk
      );

      return {
        id: communityPk.toBase58(),
        name: communityAccount.name,
        creator: communityAccount.creator.toBase58(),
        followers: communityAccount.followers.toNumber(),
        bump: communityAccount.bump,
      };
    })
  );

  return communities;
}

export const fetchComments = async (
  program: Program<Reddit>
): Promise<Reddit[]> => {
  return await program.account.comment.all();
};

// export async function getCommunityByName(program: Program<Reddit>, name: string) {
//     const [pda] = getCommunityAddress(name, program);
//     return await program.account.community.fetch(pda);
// }

// PDAs
export const getCommunityAddress = (
  name: string,
  creator: PublicKey,
  program: Program<Reddit>
) => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(COMMUNITY_SEED), Buffer.from(name), creator.toBuffer()],
    program.programId
  );
};

export const getPostAddress = (
  author: PublicKey,
  title: string,
  community: PublicKey,
  programID: PublicKey
) => {
  let hexString = crypto
    .createHash("sha256")
    .update(title, "utf-8")
    .digest("hex");
  let titleSeed = Uint8Array.from(Buffer.from(hexString, "hex"));

  return PublicKey.findProgramAddressSync(
    [
      Buffer.from(POST_SEED),
      titleSeed,
      author.toBuffer(),
      community.toBuffer(),
    ],
    programID
  );
};

export const getPostVoteAddress = (
  voter: PublicKey,
  post: PublicKey,
  programID: PublicKey
) => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(POST_VOTE_SEED), voter.toBuffer(), post.toBuffer()],
    programID
  );
};

export const getCommentAddress = (
  author: PublicKey,
  comment: string,
  post: PublicKey,
  programID: PublicKey
) => {
  let hexString = crypto
    .createHash("sha256")
    .update(comment, "utf-8")
    .digest("hex");
  let commentSeed = Uint8Array.from(Buffer.from(hexString, "hex"));

  return PublicKey.findProgramAddressSync(
    [
      Buffer.from(COMMENT_SEED),
      commentSeed,
      author.toBuffer(),
      post.toBuffer(),
    ],
    programID
  );
};

export const getCommentVoteAddress = (
  voter: PublicKey,
  comment: PublicKey,
  programID: PublicKey
) => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(COMMENT_VOTE_SEED), voter.toBuffer(), comment.toBuffer()],
    programID
  );
};

export const getCommunityFollowAddress = (
  follower: PublicKey,
  followedCommunity: PublicKey,
  programID: PublicKey
) => {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from(FOLLOW_COMMUNITY_SEED),
      follower.toBuffer(),
      followedCommunity.toBuffer(),
    ],
    programID
  );
};
