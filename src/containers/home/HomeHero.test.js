import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { Router } from "react-router-dom";
import { createMemoryHistory } from "history";
import playerReducer from "../../store/slices/playerSlice";
import downloadReducer from "../../store/slices/downloadSlice";
import favoriteReducer from "../../store/slices/favoriteSlice";
import HomeHero from "./HomeHero";
import { featuredLectures } from "../../data/featured-lectures";

const lecture = (id, name) => ({
    id,
    name,
    link: `https://example.com/${id}.mp3`,
    image: "https://example.com/cover.png",
    categoryId: 613,
});

const renderHero = (preloadedState = {}) => {
    const store = configureStore({
        reducer: { player: playerReducer, download: downloadReducer, favorite: favoriteReducer },
    });
    const base = store.getState();
    const seeded = configureStore({
        reducer: { player: playerReducer, download: downloadReducer, favorite: favoriteReducer },
        preloadedState: {
            ...base,
            player: { ...base.player, ...(preloadedState.player || {}) },
            favorite: { ...base.favorite, ...(preloadedState.favorite || {}) },
        },
    });
    const history = createMemoryHistory({ initialEntries: ["/"] });
    render(
        <Provider store={seeded}>
            <Router history={history}>
                <HomeHero />
            </Router>
        </Provider>
    );
    return { store: seeded, history };
};

const title = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("HomeHero", () => {
    it("opens on the first featured lecture with a greeting and one progress line per lecture", () => {
        renderHero();
        expect(screen.getByText("Assalamu Alaikum")).toBeInTheDocument();
        expect(title()).toBe(featuredLectures[0].name);
        expect(screen.getByText(`Featured lecture · 1 / ${featuredLectures.length}`)).toBeInTheDocument();
        expect(within(screen.getByRole("tablist")).getAllByRole("tab")).toHaveLength(featuredLectures.length);
        expect(screen.queryByText(/Continue:/)).not.toBeInTheDocument();
    });

    it("moves to the next lecture when the progress line fills, and wraps around", () => {
        renderHero();
        fireEvent.animationEnd(screen.getByTestId("hero-progress-active"));
        expect(title()).toBe(featuredLectures[1].name);
        for (let i = 1; i < featuredLectures.length; i += 1) {
            fireEvent.animationEnd(screen.getByTestId("hero-progress-active"));
        }
        expect(title()).toBe(featuredLectures[0].name);
    });

    it("pauses the fill while hovered and resumes on leave", () => {
        renderHero();
        const hero = screen.getByTestId("home-hero");
        fireEvent.mouseEnter(hero);
        expect(screen.getByTestId("hero-progress-active").style.animationPlayState).toBe("paused");
        fireEvent.mouseLeave(hero);
        expect(screen.getByTestId("hero-progress-active").style.animationPlayState).toBe("running");
    });

    it("next, previous and the progress segments switch lectures", () => {
        renderHero();
        fireEvent.click(screen.getByLabelText("Next lecture"));
        expect(title()).toBe(featuredLectures[1].name);
        fireEvent.click(screen.getByLabelText("Previous lecture"));
        fireEvent.click(screen.getByLabelText("Previous lecture"));
        expect(title()).toBe(featuredLectures[featuredLectures.length - 1].name);
        fireEvent.click(screen.getByLabelText(`Lecture 3: ${featuredLectures[2].name}`));
        expect(title()).toBe(featuredLectures[2].name);
        expect(screen.getByLabelText(`Lecture 3: ${featuredLectures[2].name}`)).toHaveAttribute("aria-selected", "true");
    });

    it("Play lecture loads the lecture on screen into the player", () => {
        const { store } = renderHero();
        fireEvent.click(screen.getByLabelText("Next lecture"));
        fireEvent.click(screen.getByText("Play lecture"));
        const player = store.getState().player;
        expect(player.id).toBe(featuredLectures[1].id);
        expect(player.link).toBe(featuredLectures[1].link);
        expect(player.open).toBe(true);
        expect(player.currentPlayingPosition).toBe("home");
        expect(player.recentlyPlayed[player.recentlyPlayed.length - 1].id).toBe(featuredLectures[1].id);
    });

    it("while the slide's lecture plays, the line follows the audio instead of the timer", () => {
        renderHero({ player: { id: featuredLectures[0].id, playing: true, open: true } });
        expect(screen.getByText("Pause")).toBeInTheDocument();
        const fill = screen.getByTestId("hero-progress-active");
        expect(fill.style.animationPlayState).toBe("");
        fireEvent.animationEnd(fill);
        expect(title()).toBe(featuredLectures[0].name);
    });

    it("Continue plays the most recent lecture from history", () => {
        const { store } = renderHero({
            player: { recentlyPlayed: [lecture(1, "First talk"), lecture(2, "Latest talk")] },
        });
        fireEvent.click(screen.getByText(/Continue: Latest talk/));
        const player = store.getState().player;
        expect(player.id).toBe(2);
        expect(player.name).toBe("Latest talk");
        expect(player.currentPlayingPosition).toBe("recentlyPlayed");
    });

    it("shows the favorites count and navigates to favorites and playlists", () => {
        const { history, store } = renderHero({
            favorite: { favorite: [lecture(5, "Saved talk")], subCatsVisible: true },
        });
        fireEvent.click(screen.getByText("Favorites (1)"));
        expect(history.location.pathname).toBe("/favorites");
        expect(store.getState().favorite.subCatsVisible).toBe(false);
        fireEvent.click(screen.getByText("Playlists"));
        expect(history.location.pathname).toBe("/playlist");
    });
});
