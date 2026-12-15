# ElectroShop + payment demo

This repository contains two separate projects:

- `ElectroShop`: an Angular electronics store with local product data and images.
- `JopaccDemo`: a standalone ASP.NET Core project. Its `/demo` page simulates a payment locally using a test number. It does not contact JoPACC or transfer money.

## Run ElectroShop

```powershell
cd ElectroShop
npm install
npm start
```

Open <http://localhost:4200>.

## Run the payment demo

Requires .NET 10 SDK.

```powershell
cd JopaccDemo
dotnet run --launch-profile http
```

Open <http://localhost:5190>. Enter any 8–15 digit test number. The result is a local simulation only.

The supplied sample's separate `/checkout` page can send a request to a configured JoPACC Sandbox endpoint. A Sandbox response is not proof that a payment was settled.

Product image sources and licenses are listed in `ElectroShop/public/images/SOURCES.md`.
