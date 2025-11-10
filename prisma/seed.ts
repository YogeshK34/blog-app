import prisma from "@/lib/prisma";

async function main() {
    // this I think gives me all the authors from the DB, as we're using the findMany()
    const authors = await prisma.author.findMany();

    for(const author of authors) {
        // Generate a username 
        let baseUsername = author.email
        .split("@")[0]
        .toLowerCase()
        .replace(/\s+/g,'_');

        // this ensures uniqueness 
        const existing = await prisma.author.findUnique({
            where: {username: baseUsername}
        });

        if(existing) {
            baseUsername = `${baseUsername}_${author.id}`
        }

        // finally update the username, based on id
        await prisma.author.update({
            where: {id: author.id},
            data: {username: baseUsername}
        });
    }

    console.log("All authors have been backfilled with usernames!");
}

main() // calling the main function
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect(); // after completing all successfully disconnect the prisma client
    })