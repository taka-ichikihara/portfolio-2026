import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // Removido Link
import { getPostBySlug, Post } from '../lib/content';

const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;

const convertUrlsToLinks = (text: string): string => {
  return text.replace(urlRegex, (url) => {
    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = `https://${url}`; // Adiciona https:// se não houver protocolo
    }
    return `<a href="${fullUrl}" target="_blank" rel="noopener noreferrer" class="text-lime-400">${url}</a>`;
  });
};

const PostDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setError('Slug do post não fornecido.');
        setLoading(false);
        return;
      }
      try {
        const data = await getPostBySlug(slug);
        if (!data) {
          throw new Error('Post não encontrado.');
        }
        setPost(data);
      } catch (error: unknown) {
        setError((error as Error).message || 'Erro ao buscar o post.');
        console.error('Erro ao buscar o post:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return <div>Carregando post...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  if (!post) {
    return <div>Post não encontrado.</div>;
  }

  const descriptionWithLinks = post.description ? convertUrlsToLinks(post.description) : '';

  // Determinar o link permanente a ser exibido
  const displayPermalink = post.permalink || (post.slug ? `${window.location.origin}/blog/${post.slug}` : 'Link não disponível');

  return (
    <div className="bg-black text-white min-h-screen mt-16 pt-10">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-left mb-16">
          <div className="p-2">
            <h1 className="text-2xl font-semibold mb-4">{post.title}</h1>
            
            {/* {post.image_url && (
              <div className="mb-4">
                <img src={post.image_url} alt={post.title} className="w-full h-auto object-cover rounded-lg" />
              </div>
            )} */}
            {post.video_url && (
            <div className="mb-4">
              <YouTubeVideo videoUrl={post.video_url} />
            </div>
          )}
            <div className="text-gray-300 mb-4" dangerouslySetInnerHTML={{ __html: descriptionWithLinks }} />
            
            {/* Exibir o link permanente */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-400">Link Permanente:</p>
              <a href={displayPermalink} target="_blank" rel="noopener noreferrer" className="text-lime-400 break-all">
                {displayPermalink}
              </a>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

interface YouTubeVideoProps {
  videoUrl: string | null | undefined;
}

const YouTubeVideo: React.FC<YouTubeVideoProps> = ({ videoUrl }) => {
  if (!videoUrl) return null;

  // Expressão regular para verificar se é um link curto do YouTube
  const youtubeShortRegex = /https:\/\/youtu\.be\/([a-zA-Z0-9_-]+)/;
  const match = videoUrl.match(youtubeShortRegex);

  let videoId = videoUrl; // Default to the original URL

  if (match && match[1]) {
    // Se for um link curto, extraia o ID do vídeo
    videoId = `https://www.youtube.com/embed/${match[1]}`;
  }

  return (
    <iframe
      width="100%"
      height="315"
      src={videoId}
      title="YouTube video player"
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    ></iframe>
  );
};

export default PostDetails;
