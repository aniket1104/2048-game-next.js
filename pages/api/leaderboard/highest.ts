import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "GET") {
    try {
      const highestScore = await prisma.score.findFirst({
        orderBy: {
          score: "desc",
        },
        select: {
          score: true,
        },
      });

      return res.status(200).json({
        highestScore: highestScore?.score || 0,
      });
    } catch (error) {
      console.error("Error fetching highest score:", error);
      return res.status(500).json({ error: "Failed to fetch highest score" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
