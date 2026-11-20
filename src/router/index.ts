import { createRouter, createWebHistory } from "vue-router"
import AboutView from "@/views/AboutView.vue"
import ArchiveView from "@/views/ArchiveView.vue"
import BlogView from "@/views/BlogView.vue"
import CategoriesView from "@/views/CategoriesView.vue"
import HomeView from "@/views/HomeView.vue"
import LinksView from "@/views/LinksView.vue"
import NotFoundView from "@/views/NotFoundView.vue"
import PageView from "@/views/PageView.vue"
import PostView from "@/views/PostView.vue"
import ProjectsView from "@/views/ProjectsView.vue"
import TagsView from "@/views/TagsView.vue"

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 88 }
    return { top: 0 }
  },
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/posts", name: "posts", component: BlogView },
    { path: "/posts/:slug", name: "post", component: PostView },
    { path: "/archive", name: "archive", component: ArchiveView },
    { path: "/tags", name: "tags", component: TagsView },
    { path: "/tags/:tag", name: "tag", component: BlogView },
    { path: "/categories", name: "categories", component: CategoriesView },
    { path: "/categories/:name", name: "category", component: BlogView },
    { path: "/projects", name: "projects", component: ProjectsView },
    { path: "/links", name: "links", component: LinksView },
    { path: "/about", name: "about", component: AboutView },
    { path: "/:slug", name: "page", component: PageView },
    { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundView },
  ],
})
