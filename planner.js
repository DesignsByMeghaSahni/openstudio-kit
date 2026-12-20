// Apache-2.0. Adapted from main.js for variable units and scope.
const budgetPlanner = document.querySelector(".home-budget-controls");
if (budgetPlanner) {
  const progress = budgetPlanner.querySelector(".home-budget-progress");
  const steps = [...budgetPlanner.querySelectorAll("[data-budget-step]")];
  const back = budgetPlanner.querySelector(".home-budget-back");
  const next = budgetPlanner.querySelector(".home-budget-next");
  const nextLabels = ["Choose scope", "Review estimate"];
  const submit = budgetPlanner.querySelector(".home-budget-submit");
  let currentStep = 0;

  function showBudgetStep(moveFocus) {
    steps.forEach((step, index) => {
      step.hidden = index !== currentStep;
      progress.children[index].classList.toggle(
        "is-reached",
        index <= currentStep,
      );
      if (index === currentStep)
        progress.children[index].setAttribute("aria-current", "step");
      else progress.children[index].removeAttribute("aria-current");
    });
    back.disabled = currentStep === 0;
    next.hidden = currentStep === steps.length - 1;
    submit.hidden = !next.hidden;
    if (!next.hidden) next.textContent = nextLabels[currentStep];
    if (moveFocus) steps[currentStep].querySelector("legend").focus();
  }

  function advanceBudgetStep() {
    const invalid = steps[currentStep].querySelector("input:invalid");
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    currentStep += 1;
    showBudgetStep(true);
  }

  back.addEventListener("click", () => {
    currentStep -= 1;
    showBudgetStep(true);
  });
  next.addEventListener("click", advanceBudgetStep);
  budgetPlanner.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" &&
      event.target.matches("input") &&
      !next.hidden
    ) {
      event.preventDefault();
      advanceBudgetStep();
    }
  });
  progress.hidden = false;
  back.hidden = false;
  showBudgetStep(false);
}
