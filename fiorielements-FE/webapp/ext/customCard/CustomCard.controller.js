sap.ui.define([], function () {
    "use strict";

    /**
     * Controller extension of the generic OVP card (sap.ovp.cards.generic.Card)
     * for the custom card "Recent Products sold".
     */
    return {
        /**
         * Returns the items binding of the card list, so that the card framework
         * can refresh it and hide the loading placeholder when data arrives.
         *
         * @returns {sap.ui.model.ListBinding|null} items binding of the list
         */
        getCardItemsBinding: function () {
            var oList = this.getView().byId("customCardList");
            return oList ? oList.getBinding("items") : null;
        }
    };
});
