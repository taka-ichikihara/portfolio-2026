import React, { useState } from 'react';
import { uploadFile } from '../lib/content';

interface Props {
  label?: string;
  accept?: string;
  multiple?: boolean;
  onUploaded: (urls: string[]) => void;
}

/** File picker that saves into public/images via the dev admin API. */
const UploadField: React.FC<Props> = ({ label = 'Enviar arquivo', accept = 'image/*', multiple = false, onUploaded }) => {
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        urls.push(await uploadFile(file));
      }
      onUploaded(urls);
    } catch (error) {
      console.error('Erro no upload:', error);
      alert(error instanceof Error ? error.message : 'Erro desconhecido no upload.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <label className="inline-flex items-center mt-2 cursor-pointer text-sm bg-gray-200 hover:bg-gray-300 text-gray-800 py-1 px-3 rounded">
      {uploading ? 'Enviando...' : label}
      <input type="file" accept={accept} multiple={multiple} onChange={handleChange} disabled={uploading} className="hidden" />
    </label>
  );
};

export default UploadField;
