import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost, uploadFile } from '../lib/content';
import SunEditor from 'suneditor-react';
import 'suneditor/dist/css/suneditor.min.css';
import slugify from '../utils/slugify';

const AddPost: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [postLink, setPostLink] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleDescriptionChange = useCallback((content: string) => {
    setDescription(content);
  }, []);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setImageUrl(URL.createObjectURL(selectedFile) || '');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Upload first so the post is saved with the final image URL (not a blob: preview).
      const finalImageUrl = file ? await uploadFile(file) : null;
      await createPost({
        title,
        description,
        video_url: videoUrl || null,
        post_link: postLink || null,
        image_url: finalImageUrl,
        slug: slugify(title),
      });
      alert('Post adicionado com sucesso!');
      navigate('/admin');
    } catch (error) {
      console.error("Erro ao adicionar post:", error);
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Ocorreu um erro desconhecido.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h2>Adicionar Novo Post</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Título</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Descrição</label>
          <SunEditor
            name="description"
            defaultValue={description}
            onChange={handleDescriptionChange}
            setOptions={{
              height: '200px',
              buttonList: [
                ['bold', 'italic', 'underline', 'strike'],
                ['blockquote'],
                ['link', 'image'],
                ['align', 'horizontalRule', 'list'],
                ['undo', 'redo'],
                ['removeFormat']
              ]
            }}
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">URL do Vídeo (Reels)</label>
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Link do Post</label>
          <input
            type="text"
            value={postLink}
            onChange={(e) => setPostLink(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">Imagem Destacada</label>
          <input
            type="file"
            onChange={handleImageChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
          {imageUrl && <img src={imageUrl} alt="Imagem Destacada" className="mt-2 h-32" />}
        </div>
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            {loading ? 'Adicionando...' : 'Adicionar Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPost;
