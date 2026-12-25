# FoodDel quick test before GitHub

## 1. Backend (PowerShell)

```powershell
cd backend\backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:MANAGER_NAME="FoodDel Manager"
$env:MANAGER_EMAIL="YOUR_MANAGER_EMAIL"
$env:MANAGER_PASSWORD="YOUR_MANAGER_PASSWORD"
.\mvnw.cmd spring-boot:run
```

Keep this terminal running.

## 2. Customer app

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Check:
1. Menu loads.
2. Create a customer account.
3. Add dishes to cart.
4. Refresh: cart should still exist.
5. Checkout using Cash on Delivery.
6. Order confirmation appears.
7. Open **My Orders** and confirm the saved order is visible.
8. Logout and log back in; order history should still exist.

## 3. Manager app

```powershell
cd manager
npm install
npm run dev
```

Open `http://localhost:5174`.

Check:
1. Log in using the manager credentials set above.
2. Add/update/delete a menu item.
3. Open **Orders**.
4. Confirm the customer's order appears.
5. Change its status to `CONFIRMED` or `PREPARING`.
6. Return to customer **My Orders** and reopen it; the new status should appear.

## If the database login fails

Confirm the MySQL password used in `DB_PASSWORD` is the same password you use to enter MySQL from the command line.
