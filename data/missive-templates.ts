export const MissiveContentlinks = {
  EN: {
    Subject: (product: string) => `Booking request for ${product}`,
    Body: {
      Known: (data: any) => `Hello xxx,<br/><br/>

      We have a new booking request for a guest post on ${
        data?.PRODUCT
      }.<br/><br/>
      
      The topic of our article would be ${
        data?.ARTICLE_HEADLINE
      }, the anchor text is "${data?.ANCHOR_TEXT}" and the link target is: ${
        data?.TARGET_LINK
      }. The desired publication date is: ${
        data?.DUE_ON?.includes(".-") ? data?.DUE_ON : "Asap"
      }. The order ID for the booking is: ${
        data?.ORDER_ID
      } (please note this in the invoice statement).<br/><br/>
      
      Here is the link to the text: ${data?.TARGET_LINK}<br/><br/>
      
      Many thanks in advance and best regards<br/><br/>
        
      <strong style="color:red;">Please note: Our billing address has changed. New address: Humboldtstraße 20, 53639 Königswinter</strong>`,
      Unknown: (data: any) => `Hello Mr./Mrs. xxx,<br/><br/>

      I am xxx from Linkbroker. We have a booking request for a guest post on ${
        data?.PRODUCT
      }.<br/><br/>
      
      The topic of our article would be "${
        data?.ARTICLE_HEADLINE
      }", the anchor text is "${data?.ANCHOR_TEXT}" and the link target is: ${
        data?.TARGET_LINK
      }. The desired publication date is: ${
        data?.DUE_ON?.includes(".-") ? data?.DUE_ON : "Asap"
      }. The order ID for the booking is: ${
        data?.ORDER_ID
      } (please note this in the invoice statement).<br/><br/>
      
      Here is the link to the text: ${data?.TARGET_LINK}<br/><br/>
      
      If possible, we would like to ask you to place internal links and a trust link in the guest post.<br/><br/>
      
      Are you interested in publishing this post? If so, what are your conditions for this? If you have any questions, please feel free to contact me at any time.<br/><br/>
      
      Many thanks in advance and best regards<br/><br/>
        
      <strong style="color:red;">Please note: Our billing address has changed. New address: Humboldtstraße 20, 53639 Königswinter</strong>`,
    },
  },
  DE: {
    Subject: (product: string) => `Buchungsanfrage für ${product}`,
    Body: {
      Known: (data: any) => `Guten Tag xxx,<br/><br/>

        wir haben eine weitere Buchungsanfrage für einen Gastbeitrag auf ${
          data?.PRODUCT
        }.<br/><br/>
          
        Das Thema unseres Artikels wäre "${
          data?.ARTICLE_HEADLINE
        }", der Ankertext lautet "${data?.ANCHOR_TEXT}" und das Linkziel ist: ${
        data?.TARGET_LINK
      }. Das gewünschte Veröffentlichungsdatum ist: ${
        data?.DUE_ON?.includes(".-") ? data?.DUE_ON : "Sofort"
      }. Die Bestell-ID zur Buchung lautet: ${
        data?.ORDER_ID
      } (diese bitte in der Rechnung angeben).<br/><br/>
          
        Hier ist der Link zum Text: ${data?.TARGET_LINK}<br/><br/>
          
        Vielen Dank vorab und viele liebe Grüße<br/><br/>
        
        <strong style="color:red;">Achtung: Unsere Rechnungsadresse hat sich geändert. Neue Adresse: Humboldtstraße 20, 53639 Königswinter</strong>`,
      Unknown: (data: any) => `Guten Tag Herr/Frau xxx,<br/><br/>

      ich bin xxx von Linkbroker. Wir haben eine Buchungsanfrage für einen Gastbeitrag auf ${
        data?.PRODUCT
      }.<br/><br/>
      
      Das Thema unseres Artikels wäre "${
        data?.ARTICLE_HEADLINE
      }", der Ankertext lautet "${data?.ANCHOR_TEXT}" und das Linkziel ist: ${
        data?.TARGET_LINK
      }. Das gewünschte Veröffentlichungsdatum ist: ${
        data?.DUE_ON?.includes(".-") ? data?.DUE_ON : "Sofort"
      }. Die Bestell-ID zur Buchung lautet: ${
        data?.ORDER_ID
      } (diese bitte in der Rechnung angeben).<br/><br/>
      
      Hier ist der Link zum Text: ${data?.TARGET_LINK}<br/><br/>
      
      Wenn möglich, würden wir Sie bitte interne Verlinkungen und einen Trustlink in den Gastbeitrag platzieren.<br/><br/>
      
      Können Sie den Beitrag in dieser Form veröffentlichen? Falls ja, wie sind hierzu die Konditionen? Sollten Sie Fragen haben, können Sie sich gerne jederzeit an mich wenden.<br/><br/>
      
      Vielen Dank vorab und viele liebe Grüße<br/><br/>
        
      <strong style="color:red;">Achtung: Unsere Rechnungsadresse hat sich geändert. Neue Adresse: Humboldtstraße 20, 53639 Königswinter</strong>`,
    },
  },
};
