import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { getPostById, Post, updatePost, uploadFile } from '../lib/content';

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [postData, setPostData] = useState<Post | null>(null);
  const [description, setDescription] = useState('');
  const [permalink, setPermalink] = useState<string | null>(null); // Estado para o link permanente
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null); // Estado para a URL da imagem
  const [file, setFile] = useState<File | null>(null); // Estado para o arquivo da imagem
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await getPostById(id);
        if (!data) {
          throw new Error('Post não encontrado.');
        }
        setPostData(data);
        setDescription(data.description || '');
        setImageUrl(data.image_url ?? null);
        setPermalink(data.permalink ?? null);
      }  catch (error: unknown) {
        setError((error as Error).message || 'Erro ao buscar o post.');
        console.error('Erro ao buscar o post:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchPost();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (postData) {
      setPostData({ ...postData, [name]: value });
    }
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
  };

   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImageUrl(URL.createObjectURL(selectedFile) || '');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postData) return;
    setLoading(true);
    try {
      const finalImageUrl = file ? await uploadFile(file) : imageUrl;

      await updatePost(postData.id, {
        title: postData.title,
        description: description,
        video_url: postData.video_url || null,
        image_url: finalImageUrl,
        permalink: permalink,
      });

      alert('Post atualizado com sucesso!');
      navigate('/admin');
    } catch (error: unknown) {
      const errorMessage = (error as Error).message || 'Erro ao atualizar o post.';
      setError(errorMessage);
      console.error('Erro ao atualizar o post:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Carregando...</p>;
  if (error) return <p>Erro: {error}</p>;
  if (!postData) return <p>Post não encontrado.</p>;

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Editar Post</h2>
      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">Título</label>
          <input
            type="text"
            id="title"
            name="title"
            value={postData.title}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="video_url" className="block text-sm font-medium text-gray-700">URL do Vídeo (Reels)</label>
          <input
            type="text"
            id="video_url"
            name="video_url"
            value={postData.video_url || ''}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Descrição</label>
          <ReactQuill
            id="description"
            value={description}
            onChange={handleDescriptionChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="image" className="block text-sm font-medium text-gray-700">Imagem Destacada</label>
          <input
            type="file"
            id="image"
            name="image"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
          {imageUrl && <img src={imageUrl} alt="Imagem Destacada" className="mt-2 h-32" />}
        </div>
        {/* Novo campo para Link Permanente */}
        <div>
          <label htmlFor="permalink" className="block text-sm font-medium text-gray-700">Link Permanente</label>
          <input
            type="text"
            id="permalink"
            name="permalink"
            value={permalink || ''} // Use '' para evitar undefined
            onChange={(e) => setPermalink(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          />
        </div>
        <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
          Salvar Alterações
        </button>
      </form>
    </div>
  );
};

export default EditPost;
