# References

This page lists the public sources, upstream projects, and tools that we used to make this wiki. The links are in groups by topic.

Examine each downloaded item before you use it.

## Device and platform

- GSMArena, Sonim XP8 specifications: <https://www.gsmarena.com/sonim_xp8-9147.php>
- Esper, Sonim XP8 device page: <https://www.esper.io/devices/sonim-xp8>
- AT&T, XP8 software update support: <https://att.com/device-support/article/wireless/KM1259507/Sonim/XP8XP8800>
- Sonim, XP8 user guide (PDF): <https://sonim-tech.files.svdcdn.com/production/documents/XP8/XP8_ATT_EN_UG_010918.pdf>
- e/OS forum, XP8 custom-OS discussion: <https://community.e.foundation/t/sonim-xp8-please-make-e-os-available-for-this-phone-thanks/44790>

## Regulatory

- FCC ID `WYPPG4032`: <https://fccid.io/WYPPG4032>
- FCC ID `WYPPC4000`: <https://fccid.io/WYPPC4000>
- FCC ID `WYPACX04G` (XPand Direct Mode module, photos and mounting manual): <https://fccid.io/WYPACX04G>
- FCC ID `WYPACX03G` (XPand Direct Mode module, photos and mounting manual): <https://fccid.io/WYPACX03G>
- FCC OET database (internal photos, RF exhibits): <https://apps.fcc.gov/oetcf/eas/reports/GenericSearch.cfm>

## Qualcomm tools and protocol

- bkerler/edl, Qualcomm EDL/Sahara/Firehose tool: <https://github.com/bkerler/edl>
- Aleph Security, Qualcomm EDL research: <https://alephsecurity.com/2018/01/22/qualcomm-edl-1>

## Mainline Linux for SDM630 / SDM660

- sdm660-mainline, Linux and U-Boot: <https://github.com/sdm660-mainline>
- SDM630 mainline patches (lore): <https://lore.kernel.org/lkml/YSUNSmgeGgc+x5xA@ripper/t/>
- Qualcomm mainline status: <https://linux-msm.github.io/mainline-status/>
- Nura (formerly postmarketOS): <https://nura.eco/>
- SDM660 kernel package: <https://pkgs.postmarketos.org/package/master/postmarketos/aarch64/linux-postmarketos-qcom-sdm660>
- Sony Xperia XA2 (`sony-pioneer`) pmOS wiki: <https://wiki.postmarketos.org/wiki/Sony_Xperia_XA2_(sony-pioneer)>
- Rust-for-Linux: <https://rust-for-linux.com/> and <https://docs.kernel.org/rust/>

## XP8-specific community work

- ndoo/sonim-xp8-gsi, EDL backup/unlock scripts and Android GSI: <https://github.com/ndoo/sonim-xp8-gsi>
- XDA, Sonim XP8 (Root?) thread: <https://xdaforums.com/t/sonim-xp8-root.3851187/>
- rightiswrong/LineageOS-Sonim-XP8-8800, `SOURCE-PORT.md` (GPL request, CodeLinaro): <https://github.com/rightiswrong/LineageOS-Sonim-XP8-8800>
- HoldYouClose1988/genesisXP8, fastboot/TWRP findings: <https://github.com/HoldYouClose1988/genesisXP8>
- AndroidFileHost Sonim XP8 folder: <https://androidfilehost.com/?w=files&flid=302388>

## Panel and driver tooling

- linux-mdss-dsi-panel-driver-generator: <https://github.com/msm8916-mainline/linux-mdss-dsi-panel-driver-generator>

## Android platform references

- Android boot image header format: <https://source.android.com/docs/core/architecture/bootloader/boot-image-header>
- A/B (seamless) system updates: <https://source.android.com/docs/core/ota/ab>

## Licenses cited

- MIT: <https://opensource.org/license/mit>
- Creative Commons Attribution-ShareAlike 4.0 International: <https://creativecommons.org/licenses/by-sa/4.0/>

## Related pages

- [Reverse-engineering notes](reverse-engineering-notes.md)
- [Mainline Linux](mainline-linux.md)
