# Fattura Elettronica

[![Latest Version on Packagist](https://img.shields.io/packagist/v/fatturaelettronicaphp/fattura-elettronica.svg?style=flat-square)](https://packagist.org/packages/fatturaelettronicaphp/fattura-elettronica)
[![Tests](https://github.com/fatturaelettronicaphp/FatturaElettronica/actions/workflows/run-tests.yml/badge.svg?branch=master)](https://github.com/fatturaelettronicaphp/fattura-elettronica/actions/workflows/run-tests.yml)
[![Total Downloads](https://img.shields.io/packagist/dt/fatturaelettronicaphp/fattura-elettronica.svg?style=flat-square)](https://packagist.org/packages/fatturaelettronicaphp/fattura-elettronica)

Pacchetto PHP per la lettura, la generazione e la validazione della fattura elettronica, sia per la Pubblica Amministrazione che tra privati (B2B), oltre che per il formato di Fattura Elettronica Semplificata.

Il pacchetto è utilizzato per gestione delle fatture elettroniche nel portale [https://www.shellrent.com/fattura-elettronica/](https://www.shellrent.com/fattura-elettronica/?utm_source=fatturaelettronicaphp)

## Installazione

Il pacchetto viene installato attraverso composer, e richiede PHP 7.3+ o 8.0+

```bash
composer require fatturaelettronicaphp/fattura-elettronica
```

Per un controllo rapido senza configurare un progetto PHP: [valida una fattura XML o P7M online](https://socialistic.ai/en/skill/fatturaelettronica-a459fd?utm_source=github&utm_medium=readme&utm_campaign=20261208-gov-doc-application-prep&utm_content=hyperlink) (validazione su schema XSD; regole SdI escluse).

## Documentazione

E' presente una documentazione estesa qui:
 
 [https://fatturaelettronicaphp.github.io/FatturaElettronica/](https://fatturaelettronicaphp.github.io/FatturaElettronica/)

## Test

Il pacchetto è testato su una grande varietà di fattura elettroniche.
E' possibile lanciare la suite di test del pacchetto con:

``` bash
composer test
```

## Changelog

Controlla il [CHANGELOG](CHANGELOG.md) per i cambiamenti tra le versioni.

## Contribuire

Invia una Pull Request per suggerire migliorie o nuove funzionalità.

### Sicurezza

Se trovi un problema di sicurezza con il pacchetto, scrivi una mail a daniele@weble.it invece di usare le Issues di Github.

## Sponsors

<!--special start-->
<p>
  <a href="https://www.weble.it" target="_blank">
    <img width="200" src="./docs/assets/weble-logo-quadrato.png">
  </a>
  <a href="https://www.shellrent.com" target="_blank">
      <img height="220" src="./docs/assets/shellrent.jpg">
    </a>
</p>
  
<!--special end-->

## Credits

- [Weble Srl](https://www.weble.it)
- [Shellrent Srl](https://www.shellrent.com)
- [Daniele Rosario](https://github.com/Skullbock)
- [Tobia Zanarella](https://github.com/tobispace)
- [All Contributors](../../contributors)

## Licenza

The MIT License (MIT). [License File](LICENSE.md) 
