import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "POST") {
    try {
      const { score } = req.body;

      if (typeof score !== "number" || score < 0) {
        return res.status(400).json({ error: "Invalid score" });
      }

      const newScore = await prisma.score.create({
        data: {
          score,
        },
      });

      return res.status(201).json(newScore);
    } catch (error) {
      console.error("Error creating score:", error);
      return res.status(500).json({ error: "Failed to save score" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
