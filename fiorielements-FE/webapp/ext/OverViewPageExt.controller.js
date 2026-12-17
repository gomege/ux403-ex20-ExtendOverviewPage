sap.ui.define([
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Filter, FilterOperator) {
    "use strict";

    var CUSTOM_FILTER_ID = "CustomProductCategory";

    /**
     * Controller extension of the overview page (sap.ovp.app.Main) for the
     * custom filter "Custom Product Category" (course Task 4.3 and 4.4).
     */
    return {
        /**
         * Called by the overview page when the global filter is applied.
         * Category 1 filters the products HT-1000 and HT-1001, Category 2 the
         * products HT-1002 and HT-1003 (OR); "All" returns no filter.
         *
         * @returns {sap.ui.model.Filter|undefined} filter for the cards
         */
        getCustomFilters: function () {
            var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
            var aFilters = [];

            if (!oSelect) {
                return undefined;
            }

            switch (oSelect.getSelectedKey()) {
                case "Category1":
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1000" }));
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1001" }));
                    break;
                case "Category2":
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1002" }));
                    aFilters.push(new Filter({ path: "Product", operator: FilterOperator.EQ, value1: "HT-1003" }));
                    break;
                default:
                    // "All": no restriction
                    break;
            }

            if (aFilters.length > 0) {
                return new Filter(aFilters, false); // false = OR
            }
            return undefined;
        },

        /**
         * Stores the selected key in the app state (e.g. for back navigation).
         *
         * @param {object} oCustomData app state data of the extension
         */
        getCustomAppStateDataExtension: function (oCustomData) {
            if (oCustomData) {
                var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
                if (oSelect) {
                    oCustomData.Product = oSelect.getSelectedKey();
                }
            }
        },

        /**
         * Restores the selected key from the app state.
         *
         * @param {object} oCustomData app state data of the extension
         */
        restoreCustomAppStateDataExtension: function (oCustomData) {
            if (oCustomData) {
                var oSelect = this.getView().byId(CUSTOM_FILTER_ID);
                if (oSelect) {
                    oSelect.setSelectedKey(oCustomData.Product || "All");
                }
            }
        },

        /**
         * Change handler of the Select (not part of the course code).
         * The SmartFilterBar fires filterChange and the live search only for the
         * fields it creates itself, not for custom controls. Without this handler
         * the cards would not follow a change of the custom filter, because the
         * overview page uses live mode (no Go button).
         *
         * @param {sap.ui.base.Event} oEvent change event of the Select
         */
        onCustomProductCategoryChange: function (oEvent) {
            var oControl = oEvent.getSource();

            while (oControl && !oControl.isA("sap.ui.comp.smartfilterbar.SmartFilterBar")) {
                oControl = oControl.getParent();
            }
            if (oControl) {
                oControl.fireFilterChange();
                oControl.search();
            }
        }
    };
});
