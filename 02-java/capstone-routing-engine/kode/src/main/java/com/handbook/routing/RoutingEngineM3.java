package com.handbook.routing;

/**
 * Milestone M3 Routing Engine: perencanaan rute multi-stop berbatas time window
 * (Bitmask DP) dan optimasi tur Branch-and-Bound.
 */
public final class RoutingEngineM3 {
    private RoutingEngineM3() {}

    public static MultiStopTimeWindowDp.RoutePlan planTimeWindowRoute(
            long[][] travelTime, long[] earliest, long[] latest, long[] serviceTime) {
        return MultiStopTimeWindowDp.solve(travelTime, earliest, latest, serviceTime);
    }

    public static BranchAndBoundRouter.TourResult optimizeMultiStopTour(long[][] dist) {
        return BranchAndBoundRouter.solveTour(dist);
    }
}
