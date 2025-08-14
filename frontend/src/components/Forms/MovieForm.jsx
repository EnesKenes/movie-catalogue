import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const MovieForm = ({
                     initialData = {},
                     directors = [],
                     onSubmit,
                     onCancel,
                     isEditing,
                   }) => {
  const { toast } = useToast();
  const [form, setForm] = useState(() => ({
    title: initialData.title || "",
    year: initialData.year || "",
    genre: initialData.genre || "",
    directorId: initialData.directorDTO?.id?.toString() || initialData.directorId?.toString() || "",
    imageFile: null,
    imagePreview: initialData.imagePath || null,
    description: initialData.description || "",
  }));

  const sortedDirectors = [...directors].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  // Only reset form values when editing
  useEffect(() => {
    if (isEditing && initialData) {
      setForm((prev) => ({
        ...prev,
        title: initialData.title || "",
        year: initialData.year || "",
        genre: initialData.genre || "",
        directorId: initialData.directorDTO?.id?.toString() || initialData.directorId?.toString() || "",
        imagePreview: initialData.imagePath || null,
        description: initialData.description || "",
      }));
    }
  }, [initialData, isEditing, directors]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (form.imageFile) URL.revokeObjectURL(form.imagePreview);

    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.directorId) {
      toast({
        variant: "destructive",
        title: "Validation error",
        description: "Please select a director",
      });
      return;
    }

    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => handleChange("title", e.target.value)}
          placeholder="Movie title"
        />
      </div>

      {/* Year */}
      <div>
        <Label htmlFor="year">Year</Label>
        <Input
          id="year"
          type="number"
          value={form.year}
          onChange={(e) => handleChange("year", e.target.value)}
          placeholder="Release year"
        />
      </div>

      {/* Genre */}
      <div>
        <Label htmlFor="genre">Genre</Label>
        <Input
          id="genre"
          value={form.genre}
          onChange={(e) => handleChange("genre", e.target.value)}
          placeholder="Genre (e.g., Drama)"
        />
      </div>

      {/* Director */}
      <div>
        <Label htmlFor="director">Director</Label>
        <Select
          value={form.directorId}
          onValueChange={(value) => {
            const selected = sortedDirectors.find(d => String(d.id) === value);
            handleChange("directorId", value);
            handleChange("directorName", selected?.name || "");
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select director" />
          </SelectTrigger>
          <SelectContent>
            {sortedDirectors.map((director) => (
              <SelectItem key={director.id} value={String(director.id)}>
                {director.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Movie description"
        />
      </div>

      {/* Image */}
      <div>
        <Label htmlFor="image">Cover Image</Label>
        <Input
          id="image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        {/*{form.imagePreview && (*/}
        {/*  <img*/}
        {/*    src={form.imagePreview}*/}
        {/*    alt="Preview"*/}
        {/*    className="mt-2 max-h-40 rounded"*/}
        {/*  />*/}
        {/*)}*/}
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="flex-1">
          {isEditing ? "Update Movie" : "Create Movie"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default MovieForm;
