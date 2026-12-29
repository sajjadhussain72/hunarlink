export interface Project {
  id: string;
  slug: string;
  title: string;
  service: string;
  location: string;
  completedAt: string;
  image: string;
}

export const categories = [
  "Home Maintenance",
  "Home Remodeling",
  "Outdoor Upkeep",
  "Essential Home Services",
];

export const projects: Project[] = [
  {
    id: "1",
    slug: "electrical-installation-gilgit",
    title: "Complete Electrical Installation",
    service: "Home Maintenance",
    location: "Gilgit",
    completedAt: "2024-01-15",
    image: "/pexels-kindelmedia-8487379.jpg",
  },
  {
    id: "2",
    slug: "plumbing-repair-skardu",
    title: "Plumbing System Repair",
    service: "Home Maintenance",
    location: "Skardu",
    completedAt: "2024-02-20",
    image: "/pexels-gaion-16215514.jpg",
  },
  {
    id: "21",
    slug: "plumbing-repair-skardu-2",
    title: "Plumbing System Repair",
    service: "Home Maintenance",
    location: "Skardu",
    completedAt: "2024-02-20",
    image: "/pexels-gaion-16215514.jpg",
  },
  {
    id: "12",
    slug: "plumbing-repair-skardu-2",
    title: "Plumbing System Repair",
    service: "Home Maintenance",
    location: "Skardu",
    completedAt: "2024-02-20",
    image: "/pexels-gaion-16215514.jpg",
  },
  {
    id: "3",
    slug: "carpentry-furniture-islamabad",
    title: "Custom Furniture Design",
    service: "Home Remodeling",
    location: "Islamabad",
    completedAt: "2024-03-10",
    image: "/Roofing Renovation in a Sunlit Woodland Setting.png",
  },
  {
    id: "4",
    slug: "interior-painting-lahore",
    title: "Interior House Painting",
    service: "Home Remodeling",
    location: "Lahore",
    completedAt: "2024-04-05",
    image: "/pexels-sirmudi_photography-2155088036-34507559.jpg",
  },
   {
    id: "13",
    slug: "interior-painting-lahore",
    title: "Interior House Painting",
    service: "Home Remodeling",
    location: "Lahore",
    completedAt: "2024-04-05",
    image: "/pexels-sirmudi_photography-2155088036-34507559.jpg",
  },
  {
    id: "5",
    slug: "landscaping-karachi",
    title: "Garden Landscaping",
    service: "Outdoor Upkeep",
    location: "Karachi",
    completedAt: "2024-04-15",
    image: "/Sunlit Roofline.png",
  },
    {
    id: "25",
    slug: "landscaping-karachi",
    title: "Garden Landscaping",
    service: "Outdoor Upkeep",
    location: "Karachi",
    completedAt: "2024-04-15",
    image: "/Sunlit Roofline.png",
  },
  {
    id: "6",
    slug: "house-cleaning-peshawar",
    title: "Complete House Cleaning",
    service: "Essential Home Services",
    location: "Peshawar",
    completedAt: "2024-05-01",
    image: "/pexels-kindelmedia-8487379.jpg",
  },
];
