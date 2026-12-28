# Changelog

I cambiamenti essenziali a `FatturaElettronica` verranno documentati qui

## [2.8.5](https://github.com/fatturaelettronicaphp/FatturaElettronica/compare/2.8.4...2.8.5) (2026-12-28)


### Bug Fixes

* write sender contacts when only phone or only email is set ([#152](https://github.com/fatturaelettronicaphp/FatturaElettronica/issues/152)) ([369673e](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/369673e30544484d6df2f694028fb74ae22ac414))

## [2.8.4](https://github.com/fatturaelettronicaphp/FatturaElettronica/compare/2.8.3...2.8.4) (2026-12-09)

### Bug Fixes

* **deps:** supporto a `league/iso3166 ^4.7`, mantenendo compatibilità con `^2.1 || ^3.0`.

# 2.8.0
- La libreria ora pulisce eventuali file temporanei generati durante il decoding

# 2.7.0
- Aggiornato il file xsd della fattura elettronica a 1.2.3
- Aggiornato il file xsd della fattura semplificata a 1.0.2

## [2.8.3](https://github.com/fatturaelettronicaphp/FatturaElettronica/compare/2.8.2...2.8.3) (2026-12-04)


### Bug Fixes

* **ci:** complete protected maintenance merges ([43556d3](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/43556d31c863c522626933bb901a39171a9fe629))
* **ci:** create individual Composer lockfile patch PRs ([d266387](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/d2663877bd03e3961807031c17404e051244e5ea))
* **ci:** handle Composer metadata and refresh stale maintenance PRs ([6d1fa27](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/6d1fa27bf95d53df0b55ca0136555e673dfdb861))
* **ci:** merge tested Dependabot lockfile patches after CI ([72f27ca](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/72f27ca429921329f4229553b1715642e2aace86))
* **deps:** bump alcohol/iso4217 from 4.3.0 to 4.3.1 ([#134](https://github.com/fatturaelettronicaphp/FatturaElettronica/issues/134)) ([76bba15](https://github.com/fatturaelettronicaphp/FatturaElettronica/commit/76bba15b1604495d94a200ab8896b13834e2c2ff))

## 2.6.15
- Fixed unwanted single quote during error parsing

## 2.6.14
- Risolto problema nella scrittura di documenti senza quantità prodotto

## 2.6.12
- Risolto problema nel parsing del RiferimentoNumeroLinea nel DatiDDT

## 2.6.11
- Risolto problema nel parsing del RiferimentoAmministrazione nel CedentePrestatore

## 2.6.10
- Risolto problema nel parsing della ritenuta

## 2.6.9
- Possibilità di aggiungere allegati senza file

## 2.6.8
- Aggiunto il tipo di documento TD28 (grazie @itajackass)

## 2.6.7
- Aggiunto il parsing del riferimento amministrativo

## 2.6.6
- Aggiunte informazioni mancanti nel parsing dei dati di pagamento

## 2.6.5
- Fix decimali con 8 cifre

## 2.6.4
- Fix xml per l'invio allo SDI

## 2.6.3
- Fix `DataDDT` e `NumeroDDT`

## 2.6.1
- Fix Typo in `DatiContratto`

## 2.6.0
- Importante aggiornamento del document writer con supporto a tutti i campi della fattura elettronica, compresi test

## 2.5.2
- Fix della nuova funzionalità di pretty print XML

## 2.5.1
- Possibilità di formattare in "pretty print" gli xml scritti

## 2.5.0
- Aggiornata compatibilità con la versione 1.6.4 della fattura elettronica
- Sistemata compatibilità con `NumeroLicenzaGuida`
- Sistemato `NumeroRiferimentoLinea`

## 2.4.3
- Aggiunto supporto per `NumeroLicenzaGuida` nei dati vettore

## 2.4.2
- Risolto problema con la scrittura di Fatture Elettroniche con più di un allegato

## 2.4.1
- Risolto un errore relativo al `RappresentanteFiscale`

## 2.4.0
- Aggiunto supporto alla codifica CMS

## 2.3.0
- Supporto per multipe righe di beni e servizi nelle fatture elettroniche semplificate.

## 2.2.3

- Fix per Indirizzo Resa

## 2.2.2

- Fix per campi con spazi.

## 2.2.0
- Aggiunta gestione multiple ritenute (grazie @vetarsonr)

## 2.1.0 - 15/11/2021
- Aggiornata compatibilità XSD
- Risolto problema formato email con "-"

## 2.0.0
- Compatibilità con PHP 8.0

## 1.0.0 - 2019-03-28

- Release Iniziale
- Lettura
- Scrittura
- Validazione
