import React, { useEffect, useMemo, Fragment } from "react";
import {
  Hero,
  TestimonialSection,
  WhyDiscoverNeedMet,
  ArticleHomeSection,
  PartnerNetworkSection,
  TeamSection,
} from "./Sections";
import {
  CategorySection,
  ListingSection,
  SystemState,
  Hyperlocal,
  TrendingSearches,
  BusinessCTA,
  HomeLoader,
  Banner,
  SEO,
  SpotlightListingCard,
} from "../../components";

import ErrorImg from "../../assets/error.png";
import {
  getNewListings,
  getRecommendedListings,
  getListingByCategory,
} from "../../services/firebase/firestore/listingService.js";
import { useQuery, useQueries } from "@tanstack/react-query";
import { getHomeDetails } from "../../services/firebase/firestore/homeService.js";
import useInfo from "../../contexts/infoContext.jsx";
import { generateSlug } from "../../utils/slugify.js";

function Home() {
  const {
    data: homeData,
    isLoading: homeLoading,
    error: homeError,
    refetch: refetchHome,
  } = useQuery({
    queryKey: ["homeDetails"],
    queryFn: () => getHomeDetails(),
    staleTime: 60 * 1000, // 1 minute so admin edits appear promptly
    gcTime: 24 * 60 * 60 * 1000,
  });

  useEffect(() => {
    const handleHomeChanged = () => refetchHome();
    window.addEventListener("needmet:home_changed", handleHomeChanged);
    return () => {
      window.removeEventListener("needmet:home_changed", handleHomeChanged);
    };
  }, [refetchHome]);

  const { setContactNo } = useInfo();
  useEffect(() => {
    if (homeData?.whatsappSupport) {
      setContactNo(homeData.whatsappSupport);
    }
  }, [homeData, setContactNo]);

  const categoryList = homeData?.listings ?? [];

  const activeBanners = useMemo(() => {
    return (homeData?.banners || [])
      .filter((b) => b.isActive !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [homeData?.banners]);

  const homeTeam = homeData?.team;
  const activeTeamMembers = useMemo(() => {
    const rawTeam = Array.isArray(homeTeam)
      ? homeTeam
      : homeTeam && typeof homeTeam === "object"
        ? Object.values(homeTeam)
        : [];
    return rawTeam
      .filter((m) => m && m.isActive !== false)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }, [homeTeam]);

  const { data: rawRecommendedListings = [] } = useQuery({
    queryKey: ["recommendedListings", "short"],
    queryFn: () => getRecommendedListings({ quantity: 20 }),
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 24 * 60 * 60 * 1000,
  });

  const { data: rawNewListings = [] } = useQuery({
    queryKey: ["newListings", "short"],
    queryFn: () => getNewListings({ quantity: 20 }),
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 24 * 60 * 60 * 1000,
  });

  const recommendedListings = useMemo(() => {
    return (rawRecommendedListings || []).filter((item) => Boolean(item?.verifiedBy));
  }, [rawRecommendedListings]);

  const newListings = useMemo(() => {
    return (rawNewListings || []).filter((item) => Boolean(item?.verifiedBy));
  }, [rawNewListings]);

  const categoryQueries = useQueries({
    queries: categoryList.map((category) => ({
      queryKey: ["categoryListings", category],
      queryFn: () => getListingByCategory({ category: [category], quantity: 20 }),
      enabled: !!category,
      staleTime: 30 * 60 * 1000, // 30 minutes
      gcTime: 24 * 60 * 60 * 1000,
    })),
  });

  if (homeLoading) {
    return <HomeLoader />;
  }

  if (homeError) {
    return (
      <SystemState
        imageSrc={ErrorImg}
        title="OOPS! Something Went"
        highlight="Wrong"
        message="We couldn't load the content right now. Please check your connection and try again later."
        actionType="refresh"
        actionLabel="Try Again"
      />
    );
  }

  return (
    <div className="w-full bg-background min-h-screen text-on-surface font-primary antialiased">
      <SEO
        title="NeedMet | Find Local Businesses & Services Near You"
        description="Search and discover trusted local service providers, shops, salons, electricians, and businesses in your area. Fast, verified, and community-recommended."
      />

      {/* 1. HERO SECTION */}
      <Hero data={homeData} />

      {/* 2. EXPLORE POPULAR CATEGORIES */}
      <CategorySection
        title="Explore Popular Categories"
        subTitle="DISCOVER LOCAL SERVICES"
        data={homeData}
        see_all_navigate="/all_categories"
      />

      {/* 3. TRENDING SEARCHES */}
      <div className="px-[18px] sm:px-8 lg:px-[70px] py-4 bg-background">
        <TrendingSearches />
      </div>

      {/* 4. OUR PARTNERS (Marquee separated from Testimonials & Team) */}
      <PartnerNetworkSection />

      {/* 5. BUSINESSES NEAR YOU / RECOMMENDED */}
      {recommendedListings.length > 0 && (
        <ListingSection
          title="Businesses Near You"
          subTitle="LOCAL SPOTLIGHT"
          listings={recommendedListings}
          see_all_navigate="/listings/recommended"
          bgColor="transparent"
          CardComponent={SpotlightListingCard}
        />
      )}

      {/* 6. EXPLORE BUSINESSES BY LOCATION (REGIONAL HUBS) */}
      <Hyperlocal />

      {/* 7. TESTIMONIALS (Reviews carousel separated from Partners & Team) */}
      <TestimonialSection />

      {/* 8. WHY DISCOVER WITH NEEDMET */}
      <WhyDiscoverNeedMet />

      {/* 7. NEWLY ADDED LISTINGS */}
      {newListings.length > 0 && (
        <ListingSection
          title="Newly Added"
          subTitle="FRESH ON NEEDMET"
          listings={newListings}
          see_all_navigate="/listings/newly_added"
          bgColor="var(--background-secondary)"
          CardComponent={SpotlightListingCard}
        />
      )}

      {/* 8. HOME BANNER */}
      {activeBanners[0] && (
        <Banner
          imageUrl={activeBanners[0].imageUrl}
          webUrl={activeBanners[0].webUrl}
          route={activeBanners[0].route}
          image={activeBanners[0].image}
          weburl={activeBanners[0].weburl}
          redirectUrl={activeBanners[0].redirectUrl}
        />
      )}

      {/* 9. CATEGORY LISTINGS & BANNERS */}
      {categoryList.map((category, index) => {
        const rawCategoryListings = categoryQueries[index]?.data ?? [];
        const listings = (rawCategoryListings || []).filter((item) => Boolean(item?.verifiedBy));

        if (!listings || listings.length === 0) return null;

        const bannerItem =
          activeBanners.length > 1
            ? activeBanners[(index + 1) % activeBanners.length]
            : null;

        return (
          <Fragment key={category}>
            <ListingSection
              title={category}
              subTitle="SPECIALLY FOR YOU"
              listings={listings}
              see_all_navigate={`/listings/category/${generateSlug(category)}`}
              bgColor="transparent"
              CardComponent={SpotlightListingCard}
            />

            {bannerItem && (
              <Banner
                imageUrl={bannerItem.imageUrl}
                webUrl={bannerItem.webUrl}
                route={bannerItem.route}
                image={bannerItem.image}
                weburl={bannerItem.weburl}
                redirectUrl={bannerItem.redirectUrl}
              />
            )}
          </Fragment>
        );
      })}

      {/* 11. LOCAL GUIDES & ARTICLES */}
      <ArticleHomeSection />

      {/* 12. TEAM SECTION (Compact moving cards above CTA) */}
      <TeamSection members={activeTeamMembers} />

      {/* 13. LIST YOUR BUSINESS CTA */}
      <BusinessCTA bgColor="var(--primary-surface)" />
    </div>
  );
}

export default Home;