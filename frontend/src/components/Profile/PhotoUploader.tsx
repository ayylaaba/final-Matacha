"use client";

import { useDropzone } from "react-dropzone";
import NextImage from "next/image";
import { X, Upload, RotateCw } from "lucide-react";

interface Props {
    photos: string[];
    setPhotos: (photos: string[]) => void;
}

export default function PhotoUploader({ photos, setPhotos }: Props) {
    const rotateImage = (index: number) => {
        const img = new Image();
        img.src = photos[index];

        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            canvas.width = img.height;
            canvas.height = img.width;

            ctx?.translate(canvas.width / 2, canvas.height / 2);
            ctx?.rotate((90 * Math.PI) / 180);
            ctx?.drawImage(img, -img.width / 2, -img.height / 2);

            const rotated = canvas.toDataURL("image/jpeg", 0.7);

            const updated = [...photos];
            updated[index] = rotated;

            setPhotos(updated);
        };
    };

    const onDrop = (acceptedFiles: File[]) => {
        const remainingSlots = 5 - photos.length;
        const files = acceptedFiles.slice(0, remainingSlots);

        files.forEach((file) => {
            const reader = new FileReader();

            reader.onloadend = () => {
                setPhotos((prev) => [...prev, reader.result as string]);
            };

            reader.readAsDataURL(file);
        });
    };

    const { getRootProps, getInputProps } = useDropzone({
        accept: { "image/*": [] },
        onDrop,
    });

    const removePhoto = (index: number) => {
        setPhotos(photos.filter((_, i) => i !== index));
    };

    return (
        <div className="flex flex-wrap gap-4">

            {photos.map((photo, index) => (
               <div key={index} className="relative">
               <NextImage
                 src={photo}
                 alt="photo"
                 width={120}
                 height={120}
                 className="w-28 h-28 object-cover rounded-lg"
               />
             
               <button
                 type="button"
                 onClick={() => rotateImage(index)}
                 className="absolute bottom-1 left-1 bg-white rounded-full p-1 shadow"
               >
                 <RotateCw size={14} />
               </button>
             
               <button
                 type="button"
                 onClick={() => removePhoto(index)}
                 className="absolute top-1 right-1 bg-white rounded-full p-1 shadow"
               >
                 <X size={14} />
               </button>
             </div>
            ))}

            {photos.length < 5 && (
                <div
                    {...getRootProps()}
                    className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:border-rose-400"
                >
                    <input {...getInputProps()} />
                    <Upload size={20} className="text-gray-400" />
                    <span className="text-xs text-gray-400">Upload</span>
                </div>
            )}

        </div>
    );
}