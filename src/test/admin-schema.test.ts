import { describe, expect, it } from 'vitest';
import { projectSchema, reviewSchema } from '@/lib/admin-schema';
const project = {title:'A real project',category:'Software development',description:'Project details',image_url:'',tags:'Web',published:false};
const review = {client_name:'Client',company:'Business',quote:'A useful solution.',rating:5,published:false};
describe('Portfolio management rules', () => {
 it('accepts draft projects', () => expect(projectSchema.safeParse(project).success).toBe(true));
 it('rejects unsafe image links', () => expect(projectSchema.safeParse({...project,image_url:'javascript:alert(1)'}).success).toBe(false));
 it('accepts a five-star review', () => expect(reviewSchema.safeParse(review).success).toBe(true));
 it('rejects ratings outside one to five', () => expect(reviewSchema.safeParse({...review,rating:6}).success).toBe(false));
});
