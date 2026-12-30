# Nandini Chaudhary · Product Manager

[Portfolio](https://www.nandini.cc/) · [About](https://www.nandini.cc/about) · [Résumé](https://www.nandini.cc/assets/Nandini-Chaudhary-Resume.pdf)

- [Fingular · Why turn down an approved loan?](https://www.nandini.cc/work/finding-the-real-problem)
- [Hirelyst · What a résumé can’t show](https://www.nandini.cc/work/building-hirelyst)
- [Polaris · Why did the AI say no?](https://www.nandini.cc/work/testing-the-editor)
- [Fingular · What should a pause button stop?](https://www.nandini.cc/work/designing-inside-constraints)

The static site lives in dist/ and serves extensionless paths. Preview it locally with a clean-URL static server, for example `npx serve dist`. Production uses the settings in vercel.json. Only dist/ is public. CSS, scripts, fonts and artwork are local.

The private portfolio résumé folder is excluded from Git. For a fresh checkout, restore the owner’s approved Nandini/resume folder into resume/ from the matching private release archive. Edit resume/resume.json, install resume/requirements.txt in a Python 3.10+ virtual environment, then run `python resume/build.py` and `python tools/verify.py`. Check the one-page download at reading size. Do not use older application résumés as public downloads.
