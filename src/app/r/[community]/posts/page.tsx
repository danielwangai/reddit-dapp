type Params = {
    params: {
        community: string;
        id: string;
    };
};

export default function PostPage({ params }: Params) {
    const { community, id } = params;

    return (
        <main className="p-6">
            <h1 className="text-2xl font-bold mb-4">Post {id}</h1>
            <p>Community: {community}</p>
        </main>
    );
}
