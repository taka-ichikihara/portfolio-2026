export interface Case {
  id: string;
  title: string;
  image: string;
  category: string;
  client: string;
  description: string;
  role: string;
  year: number;
  technologies: string[];
  detailImages: string[];
  created_at: string;
  likesCount?: number;
  video?: string | null;
  liveUrl?: string | null; // slug usado na URL /cases/:liveUrl
}
