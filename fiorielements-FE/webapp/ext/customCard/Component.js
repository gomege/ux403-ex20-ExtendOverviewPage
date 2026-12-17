sap.ui.define([
    "sap/ovp/cards/custom/Component"
], function (CustomCardComponent) {
    "use strict";

    /**
     * Custom card "Recent Products sold" (card01, course Task 5).
     * Content and header come from the fragments of this folder; the card
     * controller is extended with CustomCard.controller.js.
     */
    return CustomCardComponent.extend("ztrainovpx.salesoverviewext.ext.customCard.Component", {
        metadata: {
            properties: {
                contentFragment: {
                    type: "string",
                    defaultValue: "ztrainovpx.salesoverviewext.ext.customCard.CustomCardContent"
                },
                headerFragment: {
                    type: "string",
                    defaultValue: "ztrainovpx.salesoverviewext.ext.customCard.CustomCardHeader"
                }
            },
            customizing: {
                "sap.ui.controllerExtensions": {
                    "sap.ovp.cards.generic.Card": {
                        controllerName: "ztrainovpx.salesoverviewext.ext.customCard.CustomCard"
                    }
                }
            }
        }
    });
});
