-- Fix breakdown_tag foreign key to reference element_category instead of element
-- This is needed because we're now using a 2-level hierarchy:
-- element_category (Elements) -> element (Tags)
-- And breakdown_tag should reference element_category, not element

-- First, drop the old foreign key constraint
ALTER TABLE "breakdown_tag" 
DROP CONSTRAINT "breakdown_tag_element_id_fkey";

-- Add the new foreign key constraint that references element_category
ALTER TABLE "breakdown_tag" 
ADD CONSTRAINT "breakdown_tag_element_id_fkey" 
FOREIGN KEY ("element_id") REFERENCES "element_category"("id") ON DELETE cascade;
