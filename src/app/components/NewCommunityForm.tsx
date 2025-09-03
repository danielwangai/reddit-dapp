// "use client";
// import {useMemo, useState} from "react";
// import {useWallet} from "@solana/wallet-adapter-react";
// import {getProvider} from "@/app/services/blockchain";
// import {toast} from "react-toastify";
// import {createCommunity, fetchCommunities} from "@/app/services/blockchain";
//
// export default function NewCommunityForm({ onSubmit }: { onSubmit: (title: string) => void }) {
//     const {publicKey, sendTransaction, signTransaction} = useWallet();
//     const program = useMemo(
//         () => getProvider(publicKey, signTransaction, sendTransaction),
//         [publicKey, signTransaction, sendTransaction]
//     );
//
//     const [name, setName] = useState("");
//
//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!publicKey) return toast.warn("please connect your wallet")
//         await toast.promise(
//             new Promise<void>(async (resolve, reject) => {
//                 try {
//                     const tx = await createCommunity(name, program, publicKey);
//                     resolve(tx);
//                     console.log("TX: ", tx);
//
//                     // all
//
//                     const communities = await fetchCommunities(program);
//                     console.log("communities: ", communities);
//                 }catch (e) {
//                     reject(e);
//                 }
//             }),
//             {
//                 pending: "Approve transaction...",
//                 success: "Transaction successful...",
//                 error: "Encountered error...",
//             }
//         )
//     }
//
//     return (
//         <form
//             onSubmit={(e) => {
//                 e.preventDefault();
//                 if (!name.trim()) return;
//                 onSubmit(name);
//                 setName("");
//             }}
//             className="bg-white shadow-md rounded-xl p-4 mb-6"
//         >
//             <input
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 placeholder="Post title"
//                 className="w-full p-2 mb-2 border rounded"
//             />
//             <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
//                 Post
//             </button>
//         </form>
//     );
// }
