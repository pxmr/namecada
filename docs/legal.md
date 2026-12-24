# Legal notes

What the site's legal pages need, checked against the official texts. This is a
record of the sources and the conclusion, not legal advice.

## The legal notice can stay anonymous

[LCEN, article 1-1](https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000049568614)
(current text since 23 May 2024):

- I requires the publisher to make public their name, first name, domicile and
  telephone (individuals); a publication director; and the **host's** name or
  company name, address and telephone.
- II lets a person editing **non-professionally** make public **only the host's
  name/company name and address**, to preserve anonymity, on condition that the
  publisher has given the host the identifying elements from I. The host is
  bound by professional secrecy, which is **not opposable to the judicial
  authority**.
- There is no general public "on request" right: the identity sits with the
  host and the courts can obtain it.

So the legal page can show the host and a contact, not the individual's name,
address or phone, **provided the host has the identity**. The publisher is still
a controller for data-protection purposes.

## The privacy notice cannot be anonymous

[GDPR, article 13(1)(a)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
requires the information given to data subjects to include "the identity and
the contact details of the controller". The CNIL's
[Informer les personnes](https://www.cnil.fr/fr/informer-les-personnes) page
says the same: "l'identité et les coordonnées de l'organisme qui collecte les
données".

The host's access logs are personal data (IP addresses). The site also offers a
contact address. That makes the publisher a controller, and the privacy notice
must identify them. A pseudonym such as "the publisher of Namecada", or hiding
the identity behind an on-request process, does not meet the "identity" element.

Two ways out:

1. Publish the individual's name (and a contact; the address can stay private
   in the notice) only in the privacy policy. The legal notice stays anonymous
   under the LCEN.
2. Publish as a legal entity (an association or company) whose name and
   registered office are public; the individual behind it stays out of the
   pages.

If the site processes no personal data at all (no contact address, and the host
alone controls the logs under its own policy), the analysis changes; that is
worth confirming with the host and a lawyer.

## Current implementation

`apps/site/src/lib/legal.ts` holds the host details, the contact address
`namecada@proton.me` and the provisional controller name `Namecada`. The legal
notice already uses the LCEN anonymity wording. `docs/TODO.md` records the task
to replace `Namecada` with a legally compliant individual or entity identity
before the project scales.
