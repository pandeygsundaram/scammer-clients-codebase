// components/workspace/posters/product-builder/ProductInformation.tsx

import { FileText } from "lucide-react";

interface ProductInformationProps {
  title: string;
  description: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export function ProductInformation({ 
  title, 
  description, 
  onTitleChange, 
  onDescriptionChange 
}: ProductInformationProps) {
  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <h2 className="section-title">Product Information</h2>
          <p className="section-subtitle">Basic details and key features</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="form-label">Ads Name / Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Summer Sale Poster"
            className="form-input"
          />
        </div>

        <div>
          <label className="form-label">Description</label>
          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Describe the product..."
            rows={4}
            className="form-input resize-none"
          />
        </div>

        <div>
          <label className="form-label">Key Features</label>
          <input
            type="text"
            placeholder="Add key features..."
            className="form-input"
          />
        </div>
      </div>
    </div>
  );
}
